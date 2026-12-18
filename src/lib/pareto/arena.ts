/**
 * LM Arena official HF Dataset Viewer adapter.
 *
 * Dataset: lmarena-ai/leaderboard-dataset (public, CC-BY-4.0).
 * Interface: https://datasets-server.huggingface.co/rows
 *   ?dataset=lmarena-ai/leaderboard-dataset&config=<c>&split=latest&offset=<n>&length=100
 * Slices max 100 rows; paginate until fewer than `length` rows return.
 *
 * Methodology distinction (critical):
 * - webdev config: Bradley-Terry Arena Scores.
 *   Fields: rating, rating_lower, rating_upper, vote_count, rank.
 * - agent config: IPS scores (NOT Bradley-Terry/Elo).
 *   Fields: score, score_ci_lower, score_ci_upper, observation_count, session_count, rank.
 *
 * All fetching is server-side only.
 */
import type { CanonicalModel, UnmatchedRecord } from "./types";
import { resolveArenaName } from "./aliases";

const DATASET_SERVER = "https://datasets-server.huggingface.co";
export const ARENA_CONFIGS = ["webdev", "agent"] as const;
export type ArenaConfig = (typeof ARENA_CONFIGS)[number];
const PAGE_LENGTH = 100;

export interface ArenaBradleyTerryRow {
  model_name: string;
  organization?: string;
  rating: number;
  rating_lower: number;
  rating_upper: number;
  variance?: number;
  vote_count: number;
  rank: number;
  category: string;
  leaderboard_publish_date: string;
}

export interface ArenaIpsRow {
  model_name: string;
  organization?: string;
  score: number;
  score_ci_lower: number;
  score_ci_upper: number;
  observation_count: number;
  session_count: number;
  rank: number;
  category: string;
  leaderboard_publish_date: string;
}

interface ArenaRowsResponse {
  num_rows_total?: number;
  rows?: Array<{ row: Record<string, unknown> }>;
}

export type ArenaFetchPage = typeof fetchArenaPage;

/**
 * Fetch one page of the Dataset Viewer rows endpoint. Exposed for pagination tests.
 */
export async function fetchArenaPage(
  config: string,
  offset: number,
  signal?: AbortSignal
): Promise<{ response: ArenaRowsResponse; headers: Headers }> {
  const url = `${DATASET_SERVER}/rows?dataset=lmarena-ai/leaderboard-dataset&config=${encodeURIComponent(config)}&split=latest&offset=${offset}&length=${PAGE_LENGTH}`;
  const maxAttempts = 6;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal,
      cache: "no-store",
    });
    if ((res.status === 429 || res.status === 500 || res.status === 502 || res.status === 503 || res.status === 504) && attempt < maxAttempts) {
      const retryAfter = res.headers.get("Retry-After");
      const delayMs = (retryAfter ? parseInt(retryAfter, 10) : attempt === 1 ? 5 : 15) * 1000;
      await new Promise((r) => setTimeout(r, delayMs));
      continue;
    }
    if (!res.ok) throw new Error(`Arena Dataset Viewer returned ${res.status}`);
    const json = (await res.json()) as ArenaRowsResponse;
    return { response: json, headers: res.headers };
  }
  throw new Error(`Arena Dataset Viewer: retries exhausted`);
}

/**
 * Paginate through all rows for a config, up to safety cap maxPages.
 * Stops when the returned row count is < PAGE_LENGTH or num_rows_total is reached.
 */
export async function fetchArenaAllRows(
  config: string,
  options?: { maxPages?: number; fetchPage?: ArenaFetchPage }
): Promise<ArenaRowsResponse["rows"] extends undefined ? never[] : Array<{ row: Record<string, unknown> }>> {
  const { maxPages = 100, fetchPage = fetchArenaPage } = options ?? {};
  const allRows: Array<{ row: Record<string, unknown> }> = [];
  let offset = 0;
  for (let page = 0; page < maxPages; page++) {
    // Datasets-server rate-limits rapid sequential page requests; space them out.
    if (page > 0) await new Promise((r) => setTimeout(r, 1200));
    const { response } = await fetchPage(config, offset);
    const rows = response.rows ?? [];
    allRows.push(...rows);
    if (rows.length < PAGE_LENGTH) break;
    if (typeof response.num_rows_total === "number" && allRows.length >= response.num_rows_total) break;
    offset += PAGE_LENGTH;
  }
  return allRows as never[];
}

/**
 * Fetch the required latest subsets (webdev BT + agent IPS) and return structured data.
 */
export async function fetchArenaSnapshot(): Promise<ArenaSnapshotData> {
  // Space out configs as well as pages: datasets-server enforces per-IP quota.
  const webdevRows = await fetchArenaAllRows("webdev");
  await new Promise((r) => setTimeout(r, 2000));
  const agentRows = await fetchArenaAllRows("agent");
  // The webdev config also carries sub-category slices (webdev-html, webdev-react,
  // image_to_webdev) with their own rating scale. Only the "overall" slice is the
  // headline WebDev leaderboard, so keep that and never mix scales per model.
  const overall = <T extends { category?: string }>(rows: T[]) => rows.filter((r) => r.category === "overall");
  return {
    webdev: overall(webdevRows.map((r) => r.row as unknown as ArenaBradleyTerryRow)),
    agent: overall(agentRows.map((r) => r.row as unknown as ArenaIpsRow)),
    fetchedAt: new Date().toISOString(),
  };
}

export interface ArenaSnapshotData {
  webdev: ArenaBradleyTerryRow[];
  agent: ArenaIpsRow[];
  fetchedAt: string;
}

/**
 * Map Arena rows into canonical models. Preserves BT vs IPS semantics.
 */
export function mapArenaModels(
  snapshot: ArenaSnapshotData
): { matched: Map<string, Partial<CanonicalModel>>; unmatched: UnmatchedRecord[]; arenaPublishedAt: string | null } {
  const matched = new Map<string, Partial<CanonicalModel>>();
  const unmatched: UnmatchedRecord[] = [];
  const publishDates: string[] = [];

  const mergeBt = (
    canonicalId: string,
    row: ArenaBradleyTerryRow,
    slot: "overall" | "webdev"
  ) => {
    const existing = matched.get(canonicalId);
    const arena = existing?.arena ?? { overall: null, webdev: null, agent: null };
    const bt = {
      rating: row.rating,
      ratingLower: row.rating_lower,
      ratingUpper: row.rating_upper,
      voteCount: row.vote_count,
      rank: row.rank,
      category: row.category,
      publishedAt: row.leaderboard_publish_date,
    };
    arena[slot] = bt;
    if (row.leaderboard_publish_date) publishDates.push(row.leaderboard_publish_date);
    matched.set(canonicalId, { ...existing, canonicalId, arena });
  };

  for (const row of snapshot.webdev) {
    const entry = resolveArenaName(row.model_name);
    if (!entry) {
      unmatched.push({
        source: "arena",
        sourceId: row.model_name,
        displayName: row.model_name,
        reason: `Arena name "${row.model_name}" (webdev) not in explicit alias map`,
      });
      continue;
    }
    mergeBt(entry.canonicalId, row, "webdev");
  }

  for (const row of snapshot.agent) {
    const entry = resolveArenaName(row.model_name);
    if (!entry) {
      unmatched.push({
        source: "arena",
        sourceId: row.model_name,
        displayName: row.model_name,
        reason: `Arena name "${row.model_name}" (agent) not in explicit alias map`,
      });
      continue;
    }
    const existing = matched.get(entry.canonicalId);
    const arena = existing?.arena ?? { overall: null, webdev: null, agent: null };
    arena.agent = {
      score: row.score,
      scoreLower: row.score_ci_lower,
      scoreUpper: row.score_ci_upper,
      observationCount: row.observation_count,
      sessionCount: row.session_count,
      rank: row.rank,
      category: row.category,
      publishedAt: row.leaderboard_publish_date,
    };
    if (row.leaderboard_publish_date) publishDates.push(row.leaderboard_publish_date);
    matched.set(entry.canonicalId, { ...existing, canonicalId: entry.canonicalId, arena });
  }

  const arenaPublishedAt = publishDates.length > 0 ? publishDates.sort().at(-1) ?? null : null;
  return { matched, unmatched, arenaPublishedAt };
}

const EFFORT_TOKENS = new Set(["low", "medium", "high", "xhigh", "max", "thinking", "default"]);

/** Lowercase alphanumerics only, so "GPT-6 Astra" and "gpt 6 astra" compare equal. */
function squash(value: string): string {
  return value.toLowerCase().replace(/\+/g, "plus").replace(/[^a-z0-9]+/g, "");
}

/**
 * Arena lists each model once per reasoning-effort tier, e.g. "Claude Opus 5.5
 * (Max)". Strip a trailing parenthetical only when every token in it is a plain
 * effort label. Dates, "Codex Harness", "Preview" and other qualifiers are kept,
 * so those rows stay unmatched rather than being credited to the wrong model.
 */
export function arenaBaseName(name: string): string {
  const m = name.trim().match(/^(.*\S)\s*\(([^()]*)\)$/);
  if (!m) return name.trim();
  const tokens = m[2].toLowerCase().split(/[\s,]+/).filter(Boolean);
  return tokens.length > 0 && tokens.every((t) => EFFORT_TOKENS.has(t)) ? m[1].trim() : name.trim();
}

export interface ArenaAttachResult {
  models: CanonicalModel[];
  matchedModels: number;
  unmatchedNames: string[];
  arenaPublishedAt: string | null;
}

/**
 * Attach Arena scores to canonical models that already exist. Any Arena score
 * already on the input models is discarded, so the result reflects only the
 * snapshot passed in. (Arena never adds
 * models: an Arena-only record would have no quality or price on the chart).
 * Matching is exact and deterministic: the checked-in alias list first, then the
 * effort-stripped Arena name against the canonical display name. If a display
 * name is shared by several canonicals the name is treated as ambiguous and
 * skipped. When several effort tiers match one model, the highest-rated tier wins.
 */
export function attachArenaToModels(models: CanonicalModel[], snapshot: ArenaSnapshotData): ArenaAttachResult {
  const idSet = new Set(models.map((m) => m.canonicalId));
  const byName = new Map<string, string | null>();
  for (const m of models) {
    const key = squash(m.displayName);
    byName.set(key, byName.has(key) ? null : m.canonicalId);
  }
  const resolve = (arenaName: string): string | null => {
    const alias = resolveArenaName(arenaName);
    if (alias && idSet.has(alias.canonicalId)) return alias.canonicalId;
    return byName.get(squash(arenaBaseName(arenaName))) ?? null;
  };

  const webdev = new Map<string, ArenaBradleyTerryRow>();
  const agent = new Map<string, ArenaIpsRow>();
  const unmatched = new Set<string>();
  for (const row of snapshot.webdev) {
    const id = resolve(row.model_name);
    if (!id) { unmatched.add(row.model_name); continue; }
    const cur = webdev.get(id);
    if (!cur || row.rating > cur.rating) webdev.set(id, row);
  }
  for (const row of snapshot.agent) {
    const id = resolve(row.model_name);
    if (!id) { unmatched.add(row.model_name); continue; }
    const cur = agent.get(id);
    if (!cur || row.score > cur.score) agent.set(id, row);
  }

  const dates: string[] = [];
  const out = models.map((m) => {
    const w = webdev.get(m.canonicalId);
    const a = agent.get(m.canonicalId);
    // Scores come only from this run's Arena rows: a model with no row today ends
    // up with no Arena score, never an older one labelled as fresh.
    if (!w && !a) return { ...m, arena: { overall: null, webdev: null, agent: null } };
    if (w?.leaderboard_publish_date) dates.push(w.leaderboard_publish_date);
    if (a?.leaderboard_publish_date) dates.push(a.leaderboard_publish_date);
    return {
      ...m,
      arena: {
        overall: null,
        webdev: w
          ? {
              rating: w.rating,
              ratingLower: w.rating_lower,
              ratingUpper: w.rating_upper,
              voteCount: w.vote_count,
              rank: w.rank,
              category: w.category,
              publishedAt: w.leaderboard_publish_date,
            }
          : null,
        agent: a
          ? {
              score: a.score,
              scoreLower: a.score_ci_lower,
              scoreUpper: a.score_ci_upper,
              observationCount: a.observation_count,
              sessionCount: a.session_count,
              rank: a.rank,
              category: a.category,
              publishedAt: a.leaderboard_publish_date,
            }
          : null,
      },
    };
  });
  return {
    models: out,
    matchedModels: out.filter((m) => m.arena.webdev || m.arena.agent).length,
    unmatchedNames: [...unmatched].sort(),
    arenaPublishedAt: dates.sort().at(-1) ?? null,
  };
}
