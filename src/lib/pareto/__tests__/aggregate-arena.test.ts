import { describe, expect, it, vi } from "vitest";
import { buildParetoSnapshot } from "../aggregate";
import { aaFallback } from "../aa-fallback";

/** Arena scores written by the refresh workflow must reach the page unchanged. */
const withArena = {
  ...aaFallback,
  freshness: { ...aaFallback.freshness, arenaStatus: "ok" as const, arenaFetchedAt: "2026-12-18T12:00:00Z", arenaPublishedAt: "2026-12-17" },
  models: aaFallback.models.map((m, i) =>
    i === 0
      ? { ...m, arena: { overall: null, agent: null, webdev: { rating: 1900, ratingLower: 1890, ratingUpper: 1910, voteCount: 500, rank: 1, category: "overall", publishedAt: "2026-12-17" } } }
      : m
  ),
};
vi.mock("../aa-fallback", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../aa-fallback")>();
  return { ...actual, getDurableAaSnapshot: vi.fn(async () => withArena) };
});
vi.mock("../openrouter", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../openrouter")>();
  return { ...actual, fetchOpenRouterModels: vi.fn(async () => ({ models: [], fetchedAt: "2026-12-18T00:00:00Z" })) };
});

describe("aggregate reads Arena from the published snapshot", () => {
  it("serves Arena ratings and freshness without any Arena request", async () => {
    const { snapshot } = await buildParetoSnapshot();
    expect(snapshot.freshness.arenaStatus).toBe("ok");
    expect(snapshot.freshness.arenaPublishedAt).toBe("2026-12-17");
    const scored = snapshot.models.find((m) => m.canonicalId === withArena.models[0].canonicalId);
    expect(scored?.arena.webdev?.rating).toBe(1900);
  });
});
