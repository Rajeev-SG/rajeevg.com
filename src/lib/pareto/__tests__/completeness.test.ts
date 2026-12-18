/**
 * gh-198 regression tests for the completeness/health layer (gh-172).
 *
 * These tests encode the reproduced failure class: a refresh can succeed with
 * a fresh timestamp while the published catalogue is materially incomplete,
 * because upstream-scored models silently fail the canonical join. The guard
 * must reject that class BEFORE publication so the last-known-good snapshot
 * survives.
 */
import { describe, expect, it } from "vitest";
import {
  completenessGuard,
  joinAudit,
  partitionDeadWeight,
  classifyAaUnmatched,
  classifyOrUnmatched,
  DEFAULT_THRESHOLDS,
  type CompletenessStats,
} from "../completeness";
import type { CanonicalModel } from "../types";

function canonicalModel(canonicalId: string, overrides: Partial<CanonicalModel> = {}): CanonicalModel {
  return {
    canonicalId,
    displayName: canonicalId,
    organisation: "OpenAI",
    releaseDate: null,
    aa: {
      slug: null,
      intelligenceIndex: null,
      codingIndex: null,
      agenticIndex: null,
      costPerTaskUsd: null,
      throughputTokensPerSecond: null,
      latencyTtfbSeconds: null,
      intelligenceIndexVersion: null,
    },
    openrouter: null,
    arena: { overall: null, webdev: null, agent: null },
    ...overrides,
  };
}

describe("completeness guard (gh-172)", () => {
  it("accepts a healthy catalogue (coverage above threshold)", () => {
    const stats: CompletenessStats = {
      upstreamModelCount: 687,
      upstreamScoredModelCount: 600,
      canonicalCount: 400,
      qualityScoredCount: 400,
    };
    const result = completenessGuard(stats, { ...DEFAULT_THRESHOLDS, minAaCoverage: 0.5 });
    expect(result.ok).toBe(true);
    expect(result.findings).toEqual([]);
  });

  it("REJECTS the reproduced failure class: fresh timestamp, collapsed coverage", () => {
    // Real-world reproduction (gh-172/gh-198): 687 AA upstream records, only
    // 66 alias-matched → 134 quality-scored published models ≈ 19.5% coverage.
    const stats: CompletenessStats = {
      upstreamModelCount: 687,
      upstreamScoredModelCount: 300,
      canonicalCount: 159,
      qualityScoredCount: 134,
    };
    const result = completenessGuard(stats, { ...DEFAULT_THRESHOLDS, minAaCoverage: 0.5 });
    expect(result.ok).toBe(false);
    expect(result.findings.map((f) => f.check)).toContain("aa_coverage");
  });

  it("measures coverage against upstream-SCORED model identities, not raw records (AA v5 shape)", () => {
    // Live AA catalogue 2026-11-15: 741 records, but only 74 distinct model
    // identities carry any index (effort tiers collapsed; legacy rows unscored).
    const base = { upstreamModelCount: 741, upstreamScoredModelCount: 74, canonicalCount: 170 };
    expect(completenessGuard({ ...base, qualityScoredCount: 46 }, DEFAULT_THRESHOLDS).ok).toBe(true);
    const collapsed = completenessGuard({ ...base, qualityScoredCount: 30 }, DEFAULT_THRESHOLDS);
    expect(collapsed.ok).toBe(false);
    expect(collapsed.findings.find((f) => f.check === "aa_coverage")?.threshold).toBe(37);
  });

  it("REJECTS a collapse of upstream scores even when coverage looks perfect", () => {
    // Numerator and denominator come from the same AA response: if most
    // indexes go null (parser regression, upstream removal), coverage stays
    // ~100%. The absolute floor on scored identities catches it.
    const result = completenessGuard(
      { upstreamModelCount: 741, upstreamScoredModelCount: 25, canonicalCount: 170, qualityScoredCount: 25 },
      DEFAULT_THRESHOLDS
    );
    expect(result.ok).toBe(false);
    expect(result.findings.map((f) => f.check)).toContain("aa_upstream_scored_floor");
    expect(result.findings.map((f) => f.check)).not.toContain("aa_coverage");
  });

  it("rejects an absolute collapse below the quality floor even when upstream is small", () => {
    const stats: CompletenessStats = {
      upstreamModelCount: 30,
      upstreamScoredModelCount: 5,
      canonicalCount: 3,
      qualityScoredCount: 3,
    };
    const result = completenessGuard(stats, DEFAULT_THRESHOLDS);
    expect(result.ok).toBe(false);
    expect(result.findings.map((f) => f.check)).toContain("aa_quality_floor");
  });

  it("rejects when a KNOWN org's records fail creator verification (the Grok 4.7 signature)", () => {
    const stats: CompletenessStats = {
      upstreamModelCount: 100,
      upstreamScoredModelCount: 80,
      canonicalCount: 60,
      qualityScoredCount: 60,
      unmatchedByReason: { creator_name_mismatch: 2, variant_excluded: 40 },
    };
    const result = completenessGuard(stats, DEFAULT_THRESHOLDS);
    expect(result.ok).toBe(false);
    expect(result.findings.map((f) => f.check)).toContain("creator_name_mismatch");
    expect(result.findings.find((f) => f.check === "creator_name_mismatch")?.observed).toBe(2);
  });

  it("does not gate on org_unknown (legitimate new orgs surface in diagnostics, not failures)", () => {
    const stats: CompletenessStats = {
      upstreamModelCount: 100,
      upstreamScoredModelCount: 80,
      canonicalCount: 60,
      qualityScoredCount: 60,
      unmatchedByReason: { org_unknown: 15, variant_excluded: 40 },
    };
    const result = completenessGuard(stats, DEFAULT_THRESHOLDS);
    expect(result.ok).toBe(true);
  });

  it("does not divide by zero when upstream returned nothing", () => {
    const stats: CompletenessStats = {
      upstreamModelCount: 0,
      upstreamScoredModelCount: 0,
      canonicalCount: 0,
      qualityScoredCount: 0,
    };
    const result = completenessGuard(stats, DEFAULT_THRESHOLDS);
    // No coverage finding; the absolute floor still applies.
    expect(result.findings.map((f) => f.check)).toEqual(["aa_upstream_scored_floor", "aa_quality_floor"]);
  });
});

describe("join audit (gh-172)", () => {
  it("flags AA quality without an AA slug (join-layer regression)", () => {
    const models = [
      canonicalModel("openai-gpt-6-sol", {
        aa: {
          slug: null,
          intelligenceIndex: 47.5,
          codingIndex: null,
          agenticIndex: null,
          costPerTaskUsd: null,
          throughputTokensPerSecond: null,
          latencyTtfbSeconds: null,
          intelligenceIndexVersion: null,
        },
      }),
    ];
const problems = joinAudit(models);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("openai-gpt-6-sol");
    expect(problems[0]).toContain("quality metrics without an AA slug");
  });

  it("flags an OpenRouter record with both prices null (price-join regression)", () => {
    const models = [
      canonicalModel("xiaomi-mimo-v2.6-pro", {
        openrouter: {
          modelId: "xiaomi/mimo-v2.6-pro",
          inputPricePerMillion: null,
          outputPricePerMillion: null,
          contextLength: 200000,
          createdAtUnix: null,
        },
      }),
    ];
    const problems = joinAudit(models);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("OpenRouter record with both prices null");
  });

  it("flags dead-weight records: AA slug but no quality, pricing or arena data", () => {
    // The shape the alias/backfill merge paths could otherwise produce: a
    // published record carrying an AA slug and nothing usable.
    const models = [
      canonicalModel("ghost-model", {
        aa: {
          slug: "ghost-model",
          intelligenceIndex: null,
          codingIndex: null,
          agenticIndex: null,
          costPerTaskUsd: null,
          throughputTokensPerSecond: null,
          latencyTtfbSeconds: null,
          intelligenceIndexVersion: null,
        },
      }),
    ];
    const problems = joinAudit(models);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("no quality metrics and no other source data");
  });

  it("accepts an AA-slugged record with pricing but no quality yet (not dead weight)", () => {
    const models = [
      canonicalModel("early-price-model", {
        aa: {
          slug: "early-price-model",
          intelligenceIndex: null,
          codingIndex: null,
          agenticIndex: null,
          costPerTaskUsd: null,
          throughputTokensPerSecond: null,
          latencyTtfbSeconds: null,
          intelligenceIndexVersion: null,
        },
        openrouter: {
          modelId: "org/early-price-model",
          inputPricePerMillion: 1,
          outputPricePerMillion: 4,
          contextLength: 100000,
          createdAtUnix: null,
        },
      }),
    ];
    expect(joinAudit(models)).toEqual([]);
  });

  it("accepts clean models", () => {
    const models = [
      canonicalModel("xiaomi-mimo-v2.6-pro", {
        aa: {
          slug: "mimo-v2-6-pro",
          intelligenceIndex: 46.3,
          codingIndex: null,
          agenticIndex: null,
          costPerTaskUsd: null,
          throughputTokensPerSecond: null,
          latencyTtfbSeconds: null,
          intelligenceIndexVersion: "v3",
        },
        openrouter: {
          modelId: "xiaomi/mimo-v2.6-pro",
          inputPricePerMillion: 0.435,
          outputPricePerMillion: 1.74,
          contextLength: 200000,
          createdAtUnix: 1790021259,
        },
      }),
    ];
    expect(joinAudit(models)).toEqual([]);
  });
});

describe("join audit dead-weight exclusion (gh-204)", () => {
  const unscored = {
    slug: "google-gemini-2.5-flash",
    intelligenceIndex: null,
    codingIndex: null,
    agenticIndex: null,
    costPerTaskUsd: null,
    throughputTokensPerSecond: null,
    latencyTtfbSeconds: null,
    intelligenceIndexVersion: null,
  };

  it("excludes an AA-slugged record with a null index and no other source, and the run succeeds", () => {
    const { kept, excluded } = partitionDeadWeight([
      canonicalModel("google-gemini-2.5-flash", { aa: unscored }),
      canonicalModel("xiaomi-mimo-v2.6-pro", {
        aa: { ...unscored, slug: "mimo-v2-6-pro", intelligenceIndex: 46.3, intelligenceIndexVersion: "v3" },
      }),
    ]);
    expect(kept.map((m) => m.canonicalId)).toEqual(["xiaomi-mimo-v2.6-pro"]);
    expect(excluded).toEqual([
      { canonicalId: "google-gemini-2.5-flash", aaSlug: "google-gemini-2.5-flash", reason: "aa_slug_unscored" },
    ]);
    expect(joinAudit(kept)).toEqual([]);
  });

  it("keeps an AA-slugged record with a null index but usable price data", () => {
    const { kept, excluded } = partitionDeadWeight([
      canonicalModel("google-gemini-2.5-flash", {
        aa: unscored,
        openrouter: {
          modelId: "google/gemini-2.5-flash",
          inputPricePerMillion: 0.3,
          outputPricePerMillion: 2.5,
          contextLength: 1000000,
          createdAtUnix: null,
        },
      }),
    ]);
    expect(excluded).toEqual([]);
    expect(kept).toHaveLength(1);
    expect(joinAudit(kept)).toEqual([]);
  });

  it("still rejects quality metrics without an AA slug", () => {
    const { kept, excluded } = partitionDeadWeight([
      canonicalModel("openai-gpt-6-sol", { aa: { ...unscored, slug: null, intelligenceIndex: 47.5 } }),
    ]);
    expect(excluded).toEqual([]);
    const problems = joinAudit(kept);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("quality metrics without an AA slug");
  });
});

describe("unmatched diagnostics classification (gh-172)", () => {
  const knownOrgs = new Set(["OpenAI", "Anthropic", "xAI", "Xiaomi", "DeepSeek"]);
  const knownSlugs = new Set(["gpt-6-astra", "claude-opus-5-5"]);

  it("classifies an unmapped org as org_unknown (e.g. Xiaomi before the map fix)", () => {
    const d = classifyAaUnmatched({
      slug: "mimo-v2-6-pro",
      creatorName: "Xiaomi",
      knownOrgDisplayNames: new Set(["OpenAI", "Anthropic", "xAI"]),
      knownAaSlugs: knownSlugs,
    });
    expect(d.reasonCode).toBe("org_unknown");
    expect(d.org).toBe("Xiaomi");
  });

  it("classifies a documented-alias creator as creator_name_mismatch (org is known, name diverged)", () => {
    // Live case: AA renamed the xAI creator to "SpaceXAI". The org resolves
    // through the documented alias table, but the raw creator name no longer
    // equals the org display name — exactly what auto-join's equality check
    // rejects, so the record is classified as a creator-name mismatch.
    const d = classifyAaUnmatched({
      slug: "grok-4-7",
      creatorName: "SpaceXAI",
      knownOrgDisplayNames: knownOrgs,
      knownAaSlugs: knownSlugs,
      knownCreatorAliases: new Map([["xAI", ["SpaceXAI"]]]),
    });
    expect(d.reasonCode).toBe("creator_name_mismatch");
    expect(d.org).toBe("xAI");
  });

  it("classifies an OR record with no AA identity match as no_aa_counterpart", () => {
    // Live case: GLM-5.3 FlashX / GLM-5.3 Prime are priced on OpenRouter but
    // have no AA record at all — a legitimate exclusion from the quality×cost
    // frontier that must still surface in diagnostics.
    const d = classifyOrUnmatched({
      id: "z-ai/glm-5.3-flashx",
      orgSlug: "z-ai",
      aaCreatorName: null,
      orgSlugToDisplay: new Map([["z-ai", "Z.ai"], ["xiaomi", "Xiaomi"]]),
      knownCreatorAliases: new Map(),
    });
    expect(d.reasonCode).toBe("no_aa_counterpart");
  });

  it("classifies an OR record whose AA counterpart org is unknown as org_unknown", () => {
    const d = classifyOrUnmatched({
      id: "neworg/new-model",
      orgSlug: "neworg",
      aaCreatorName: "New Org",
      orgSlugToDisplay: new Map([["z-ai", "Z.ai"], ["xiaomi", "Xiaomi"]]),
      knownCreatorAliases: new Map(),
    });
    expect(d.reasonCode).toBe("org_unknown");
    expect(d.org).toBe("neworg");
  });

  it("classifies an OR record whose AA creator name matches no known name as creator_name_mismatch", () => {
    const d = classifyOrUnmatched({
      id: "x-ai/grok-4.7",
      orgSlug: "x-ai",
      aaCreatorName: "xAI Legacy Group",
      orgSlugToDisplay: new Map([["x-ai", "xAI"]]),
      knownCreatorAliases: new Map([["xAI", ["SpaceXAI"]]]),
    });
    expect(d.reasonCode).toBe("creator_name_mismatch");
    expect(d.org).toBe("xAI");
  });

  it("classifies an OR record whose AA creator name matches no known name as creator_name_mismatch", () => {
    const d = classifyOrUnmatched({
      id: "x-ai/grok-4.7",
      orgSlug: "x-ai",
      aaCreatorName: "xAI Legacy Group",
      orgSlugToDisplay: new Map([["x-ai", "xAI"]]),
      knownCreatorAliases: new Map([["xAI", ["SpaceXAI"]]]),
    });
    expect(d.reasonCode).toBe("creator_name_mismatch");
    expect(d.org).toBe("xAI");
  });

  it("classifies a fully-verifiable OR record that still failed as a regression signal", () => {
    const d = classifyOrUnmatched({
      id: "xiaomi/mimo-v2.6-pro",
      orgSlug: "xiaomi",
      aaCreatorName: "Xiaomi",
      orgSlugToDisplay: new Map([["xiaomi", "Xiaomi"]]),
      knownCreatorAliases: new Map(),
    });
    // Identity, org and creator all verify — an unmatched record here is a
    // join-layer regression, remediable the same way as an alias gap.
    expect(d.reasonCode).toBe("not_in_alias_map");
    expect(d.org).toBe("Xiaomi");
  });

  it("classifies a documented creator alias as resolvable (not org_unknown)", () => {
    const d = classifyAaUnmatched({
      slug: "grok-4-7",
      creatorName: "SpaceXAI",
      knownOrgDisplayNames: knownOrgs,
      knownAaSlugs: knownSlugs,
      knownCreatorAliases: new Map([["xAI", ["SpaceXAI"]]]),
    });
    expect(d.reasonCode).not.toBe("org_unknown");
  });

  it("flags a mapped slug that still failed as not_in_alias_map (regression signal)", () => {
    const d = classifyAaUnmatched({
      slug: "gpt-6-astra",
      creatorName: "OpenAI",
      knownOrgDisplayNames: knownOrgs,
      knownAaSlugs: knownSlugs,
    });
    expect(d.reasonCode).toBe("not_in_alias_map");
  });
});

describe("relative scored-count guard", () => {
  const base = { upstreamModelCount: 800, canonicalCount: 160, qualityScoredCount: 40 };
  it("accepts 40+ scored models at 80% or more of the last good count", () => {
    expect(completenessGuard({ ...base, upstreamScoredModelCount: 45, previousUpstreamScoredModelCount: 50 }, DEFAULT_THRESHOLDS).ok).toBe(true);
  });
  it("rejects below 80% of the last good count on the same index version", () => {
    const r = completenessGuard({ ...base, upstreamScoredModelCount: 45, previousUpstreamScoredModelCount: 113 }, DEFAULT_THRESHOLDS);
    expect(r.ok).toBe(false);
    expect(r.findings.map((f) => f.check)).toContain("aa_scored_regression");
  });
  it("skips the relative check on an index version change but keeps the 40 floor", () => {
    const stats = { ...base, previousUpstreamScoredModelCount: 113, indexVersionChanged: true };
    expect(completenessGuard({ ...stats, upstreamScoredModelCount: 45 }, DEFAULT_THRESHOLDS).ok).toBe(true);
    const low = completenessGuard({ ...stats, upstreamScoredModelCount: 39 }, DEFAULT_THRESHOLDS);
    expect(low.findings.map((f) => f.check)).toContain("aa_upstream_scored_floor");
  });
});
