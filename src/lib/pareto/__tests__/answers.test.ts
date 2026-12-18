import { describe, expect, it } from "vitest";
import fallback from "@/data/pareto-aa-fallback.json";
import { computeAnswers, isOpenWeight, VALUE_QUALITY_FLOOR } from "../answers";
import type { CanonicalModel } from "../types";

function model(name: string, org: string, intelligence: number | null, coding: number | null, cost: number | null): CanonicalModel {
  return {
    canonicalId: name,
    displayName: name,
    organisation: org,
    releaseDate: null,
    aa: { slug: name, intelligenceIndex: intelligence, codingIndex: coding, agenticIndex: null, costPerTaskUsd: cost, throughputTokensPerSecond: null, latencyTtfbSeconds: null, intelligenceIndexVersion: null },
    openrouter: null,
    arena: { overall: null, webdev: null, agent: null },
  };
}

describe("computeAnswers", () => {
  const models = [
    model("Big", "A", 100, 80, 10),
    model("Cheap Near Top", "B", 90, 70, 1),
    model("Cheaper Weak", "C", 40, 30, 0.1),
    model("Qwen3 Coder", "Alibaba", 60, 95, 2),
    model("Qwen3 Max", "Alibaba", 95, 50, 8),
    model("GLM 5.3", "Z.ai", 85, 60, 0.5),
    model("No Cost", "D", 99, 99, null),
  ];
  const a = computeAnswers(models);

  it("picks the highest intelligence overall", () => {
    expect(a.bestOverall?.name).toBe("Big");
  });
  it("best value is the cheapest model within the quality floor", () => {
    expect(VALUE_QUALITY_FLOOR).toBe(0.85);
    expect(a.bestValue?.name).toBe("GLM 5.3"); // 85 >= 0.85 * 100 and cheapest of contenders
  });
  it("best open ignores hosted-only Max models", () => {
    expect(a.bestOpen?.name).toBe("GLM 5.3");
  });
  it("best coding uses the coding index", () => {
    expect(a.bestCoding?.name).toBe("No Cost");
  });
  it("falls back to Arena WebDev when no coding index exists", () => {
    const a1 = model("Alpha", "A", 50, null, 1);
    const b1 = model("Beta", "B", 60, null, 2);
    a1.arena.webdev = { rating: 1300, ratingLower: null, ratingUpper: null, voteCount: null, rank: null, category: null, publishedAt: null };
    b1.arena.webdev = { rating: 1250, ratingLower: null, ratingUpper: null, voteCount: null, rank: null, category: null, publishedAt: null };
    const r = computeAnswers([a1, b1]);
    expect(r.bestCoding?.name).toBe("Alpha");
    expect(r.bestCoding?.scoreLabel).toBe("Arena WebDev rating");
    expect(computeAnswers([model("X", "A", 50, null, 1)]).bestCoding).toBeNull();
    const tuned = computeAnswers([model("Foo Coder", "A", 40, null, 1), model("Bar Code", "B", 55, null, 2), model("Big", "C", 90, null, 9)]);
    expect(tuned.bestCoding?.name).toBe("Bar Code");
    expect(tuned.bestCoding?.scoreLabel).toBe("AA Intelligence Index (coding-tuned)");
  });
  it("returns nulls for an empty set", () => {
    expect(computeAnswers([])).toEqual({ bestOverall: null, bestValue: null, bestOpen: null, bestCoding: null });
  });
  it("classifies open-weight names", () => {
    expect(isOpenWeight("Qwen3 Coder Next")).toBe(true);
    expect(isOpenWeight("Qwen3 Max Thinking")).toBe(false);
    expect(isOpenWeight("GPT-5")).toBe(false);
    expect(isOpenWeight("gpt-oss-120B")).toBe(true);
  });
  it("produces all four picks from the bundled snapshot", () => {
    const real = computeAnswers((fallback as unknown as { models: CanonicalModel[] }).models);
    expect(real.bestOverall).not.toBeNull();
    expect(real.bestValue).not.toBeNull();
    expect(real.bestOpen).not.toBeNull();
    expect(real.bestCoding).not.toBeNull();
  });
});
