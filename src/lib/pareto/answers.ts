/**
 * "Short answer" block for the Pareto page: four plain-English picks computed
 * from the same snapshot that feeds the chart, so the text can never drift from
 * the data.
 *
 * Definitions (kept deliberately simple and stated on the page):
 * - Best overall: highest AA Intelligence Index.
 * - Best value: among models scoring at least VALUE_QUALITY_FLOOR of the top
 *   Intelligence score, the one with the lowest AA cost per task.
 * - Best open model: highest Intelligence Index among open-weight models.
 * - Best for coding: highest AA Coding Index. Artificial Analysis' v5 index
 *   currently ships no coding scores, so when none exist this falls back to the
 *   highest Arena WebDev rating, then to the highest Intelligence Index among
 *   coding-tuned models (names containing Code, Coder or Codex), and to nothing
 *   if all of those are missing.
 * Ties go to the cheaper model. Models missing the needed numbers are skipped.
 */
import type { CanonicalModel } from "./types";

export const VALUE_QUALITY_FLOOR = 0.85;

export interface AnswerPick {
  name: string;
  organisation: string;
  /** Score the pick was chosen on. */
  score: number;
  scoreLabel: string;
  /** AA cost per task in USD, when known. */
  costPerTaskUsd: number | null;
}

export interface ParetoAnswers {
  bestOverall: AnswerPick | null;
  bestValue: AnswerPick | null;
  bestOpen: AnswerPick | null;
  bestCoding: AnswerPick | null;
}

/**
 * Open-weight families. Matched on display name, not organisation, because one
 * lab ships both open and hosted-only models (Qwen3 Max is hosted only).
 */
const OPEN_WEIGHT_PATTERNS: RegExp[] = [
  /^qwen(?!.*\b(max|plus|flash)\b)/i,
  /^deepseek/i,
  /^kimi/i,
  /^glm/i,
  /^minimax/i,
  /^llama/i,
  /gpt-oss/i,
  /^nemotron/i,
  /^phi\b/i,
  /^hermes/i,
  /^gemma/i,
  /^mistral (small|nemo)/i,
];

export function isOpenWeight(displayName: string): boolean {
  return OPEN_WEIGHT_PATTERNS.some((re) => re.test(displayName.trim()));
}

function cost(m: CanonicalModel): number {
  return m.aa.costPerTaskUsd ?? Number.POSITIVE_INFINITY;
}

function best(
  models: CanonicalModel[],
  score: (m: CanonicalModel) => number | null,
  scoreLabel: string,
): AnswerPick | null {
  let top: { m: CanonicalModel; s: number } | null = null;
  for (const m of models) {
    const s = score(m);
    if (s === null) continue;
    if (!top || s > top.s || (s === top.s && cost(m) < cost(top.m))) top = { m, s };
  }
  if (!top) return null;
  return {
    name: top.m.displayName,
    organisation: top.m.organisation,
    score: top.s,
    scoreLabel,
    costPerTaskUsd: top.m.aa.costPerTaskUsd,
  };
}

export function computeAnswers(models: CanonicalModel[]): ParetoAnswers {
  const intelligence = (m: CanonicalModel) => m.aa.intelligenceIndex;
  const bestOverall = best(models, intelligence, "AA Intelligence Index");

  let bestValue: AnswerPick | null = null;
  if (bestOverall) {
    const floor = bestOverall.score * VALUE_QUALITY_FLOOR;
    const contenders = models.filter(
      (m) => m.aa.intelligenceIndex !== null && m.aa.intelligenceIndex >= floor && m.aa.costPerTaskUsd !== null,
    );
    let pick: CanonicalModel | null = null;
    for (const m of contenders) {
      if (!pick || cost(m) < cost(pick) || (cost(m) === cost(pick) && (m.aa.intelligenceIndex ?? 0) > (pick.aa.intelligenceIndex ?? 0))) {
        pick = m;
      }
    }
    if (pick) {
      bestValue = {
        name: pick.displayName,
        organisation: pick.organisation,
        score: pick.aa.intelligenceIndex as number,
        scoreLabel: "AA Intelligence Index",
        costPerTaskUsd: pick.aa.costPerTaskUsd,
      };
    }
  }

  return {
    bestOverall,
    bestValue,
    bestOpen: best(models.filter((m) => isOpenWeight(m.displayName)), intelligence, "AA Intelligence Index"),
    bestCoding:
      best(models, (m) => m.aa.codingIndex, "AA Coding Index") ??
      best(models, (m) => m.arena.webdev?.rating ?? null, "Arena WebDev rating") ??
      best(
        models.filter((m) => /\bcode(r|x)?\b/i.test(m.displayName)),
        intelligence,
        "AA Intelligence Index (coding-tuned)",
      ),
  };
}
