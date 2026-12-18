import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { attachArenaToModels, fetchArenaSnapshot } from "../src/lib/pareto/arena";
import { getDurableAaSnapshot } from "../src/lib/pareto/aa-fallback";
import type { AaFallbackSnapshot } from "../src/lib/pareto/aa-fallback";
import type { CanonicalModel } from "../src/lib/pareto/types";

/**
 * Attach LM Arena scores to the Pareto snapshot (Hugging Face dataset
 * lmarena-ai/leaderboard-dataset, CC-BY-4.0, configs webdev + agent).
 *
 * This is a separate step from the Artificial Analysis refresh on purpose: the
 * AA step has strict completeness guards and can legitimately refuse a run when
 * AA's catalogue is mid-update. Arena data must not wait on that, so this step
 * can start from either
 *   - the snapshot the AA step just wrote (default), or
 *   - the last published snapshot on the pareto-data branch
 *     (PARETO_ARENA_BASE=durable, used when the AA step failed).
 * AA and OpenRouter numbers are never modified here, only the `arena` fields and
 * the arena* freshness keys. If the Arena fetch fails, the previously published
 * Arena scores are carried forward and marked stale rather than blanked.
 */
const snapshotPath = resolve(process.cwd(), "src/data/pareto-aa-fallback.json");
const useDurable = process.env.PARETO_ARENA_BASE === "durable";

async function loadBase(): Promise<AaFallbackSnapshot> {
  if (useDurable) {
    const durable = await getDurableAaSnapshot();
    if (!durable) throw new Error("PARETO_ARENA_BASE=durable but the pareto-data snapshot could not be read");
    return durable;
  }
  return JSON.parse(await readFile(snapshotPath, "utf8")) as AaFallbackSnapshot;
}

async function main(): Promise<void> {
  const base = await loadBase();
  let models: CanonicalModel[] = base.models;
  let freshness = { ...base.freshness };

  try {
    // Hard deadline shorter than the workflow step timeout, so a hung dataset
    // server lands in the carry-forward branch below instead of killing the step.
    const arenaSnapshot = await Promise.race([
      fetchArenaSnapshot(),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("Arena fetch exceeded 150s")), 150_000)),
    ]);
    if (arenaSnapshot.webdev.length === 0) throw new Error("Arena webdev leaderboard returned zero overall rows");
    const attached = attachArenaToModels(base.models, arenaSnapshot);
    if (attached.matchedModels === 0) throw new Error("Arena rows matched zero canonical models");
    models = attached.models;
    freshness = {
      ...freshness,
      arenaFetchedAt: arenaSnapshot.fetchedAt,
      arenaStatus: "ok",
      arenaPublishedAt: attached.arenaPublishedAt,
    };
    console.log(
      JSON.stringify({
        arena: "ok",
        webdevRows: arenaSnapshot.webdev.length,
        agentRows: arenaSnapshot.agent.length,
        matchedModels: attached.matchedModels,
        unmatchedArenaNames: attached.unmatchedNames.length,
        arenaPublishedAt: attached.arenaPublishedAt,
        base: useDurable ? "durable" : "local",
      })
    );
  } catch (err) {
    console.error(`arena: fetch failed (${err instanceof Error ? err.message : String(err)}); carrying forward last published scores`);
    const previous = useDurable ? base : await getDurableAaSnapshot();
    if (previous && (previous.freshness.arenaStatus === "ok" || previous.freshness.arenaStatus === "stale")) {
      const prevById = new Map(previous.models.map((m) => [m.canonicalId, m.arena]));
      models = base.models.map((m) => ({ ...m, arena: prevById.get(m.canonicalId) ?? m.arena }));
      freshness = {
        ...freshness,
        arenaFetchedAt: previous.freshness.arenaFetchedAt,
        arenaStatus: "stale",
        arenaPublishedAt: previous.freshness.arenaPublishedAt,
      };
    } else {
      freshness = { ...freshness, arenaStatus: "error" };
    }
  }

  const out = { ...base, freshness, models };
  await writeFile(snapshotPath, `${JSON.stringify(out, null, 2)}\n`, "utf8");
}

// Explicit exit: an abandoned in-flight fetch must not keep the process alive.
main().then(
  () => process.exit(0),
  (err) => {
    console.error(err);
    process.exit(1);
  }
);
