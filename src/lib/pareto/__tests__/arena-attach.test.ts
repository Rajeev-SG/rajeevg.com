import { describe, expect, it } from "vitest";
import { arenaBaseName, attachArenaToModels } from "../arena";
import type { ArenaBradleyTerryRow, ArenaIpsRow, ArenaSnapshotData } from "../arena";
import type { CanonicalModel } from "../types";

function model(canonicalId: string, displayName: string): CanonicalModel {
  return {
    canonicalId,
    displayName,
    organisation: "Test",
    releaseDate: null,
    aa: { slug: null, intelligenceIndex: 50, codingIndex: null, agenticIndex: null, costPerTaskUsd: null, throughputTokensPerSecond: null, latencyTtfbSeconds: null, intelligenceIndexVersion: null },
    openrouter: null,
    arena: { overall: null, webdev: null, agent: null },
  };
}

const bt = (model_name: string, rating: number): ArenaBradleyTerryRow => ({
  model_name, rating, rating_lower: rating - 10, rating_upper: rating + 10, vote_count: 100, rank: 1, category: "overall", leaderboard_publish_date: "2026-12-15",
});
const ips = (model_name: string, score: number): ArenaIpsRow => ({
  model_name, score, score_ci_lower: score - 0.01, score_ci_upper: score + 0.01, observation_count: 10, session_count: 2, rank: 1, category: "overall", leaderboard_publish_date: "2026-12-17",
});
const snap = (webdev: ArenaBradleyTerryRow[], agent: ArenaIpsRow[] = []): ArenaSnapshotData => ({ webdev, agent, fetchedAt: "2026-12-18T00:00:00Z" });

describe("arenaBaseName", () => {
  it("strips effort-only parentheticals and nothing else", () => {
    expect(arenaBaseName("Claude Opus 5.5 (Max)")).toBe("Claude Opus 5.5");
    expect(arenaBaseName("Gemini 4 Neon (xHigh)")).toBe("Gemini 4 Neon");
    expect(arenaBaseName("GPT-5.5 (High, Codex Harness)")).toBe("GPT-5.5 (High, Codex Harness)");
    expect(arenaBaseName("DeepSeek-V4-Pro (High, 20260813)")).toBe("DeepSeek-V4-Pro (High, 20260813)");
    expect(arenaBaseName("Kimi K2.7 Code")).toBe("Kimi K2.7 Code");
  });
});

describe("attachArenaToModels", () => {
  const models = [model("a-opus-5.5", "Claude Opus 5.5"), model("o-gpt-6-astra", "GPT-6 Astra"), model("x-a", "Twin"), model("x-b", "Twin")];

  it("attaches the highest-rated effort tier and reports unmatched names", () => {
    const out = attachArenaToModels(
      models,
      snap([bt("Claude Opus 5.5 (High)", 1700), bt("Claude Opus 5.5 (Max)", 1818), bt("Mystery Model", 1500), bt("GPT-5.5 (High, Codex Harness)", 1600)], [ips("GPT-6 Astra (Max)", 0.31)]),
    );
    expect(out.models.find((m) => m.canonicalId === "a-opus-5.5")?.arena.webdev?.rating).toBe(1818);
    expect(out.models.find((m) => m.canonicalId === "o-gpt-6-astra")?.arena.agent?.score).toBe(0.31);
    expect(out.matchedModels).toBe(2);
    expect(out.unmatchedNames).toEqual(["GPT-5.5 (High, Codex Harness)", "Mystery Model"]);
    expect(out.arenaPublishedAt).toBe("2026-12-17");
  });

  it("never invents a model and skips ambiguous display names", () => {
    const out = attachArenaToModels(models, snap([bt("Twin", 1400), bt("Brand New (Max)", 1900)]));
    expect(out.models).toHaveLength(models.length);
    expect(out.models.every((m) => m.arena.webdev === null)).toBe(true);
    expect(out.matchedModels).toBe(0);
  });

  it("drops stale Arena scores for models absent from this run", () => {
    const stale = models.map((m) => (m.canonicalId === "o-gpt-6-astra" ? { ...m, arena: { ...m.arena, webdev: { rating: 1, ratingLower: 1, ratingUpper: 1, voteCount: 1, rank: 1, category: "overall", publishedAt: "2026-01-01" } } } : m));
    const out = attachArenaToModels(stale, snap([bt("Claude Opus 5.5", 1800)]));
    expect(out.models.find((m) => m.canonicalId === "o-gpt-6-astra")?.arena.webdev).toBeNull();
    expect(out.matchedModels).toBe(1);
  });

  it("does not conflate names that differ only by a plus sign", () => {
    const out = attachArenaToModels([model("c-a", "Command A")], snap([bt("Command A+", 1500)]));
    expect(out.matchedModels).toBe(0);
  });

  it("leaves models without Arena rows empty", () => {
    const out = attachArenaToModels(models, snap([bt("Claude Opus 5.5", 1800)]));
    expect(out.models.find((m) => m.canonicalId === "o-gpt-6-astra")?.arena).toEqual({ overall: null, webdev: null, agent: null });
  });
});
