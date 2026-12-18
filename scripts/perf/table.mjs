#!/usr/bin/env node
// Usage: node scripts/perf/table.mjs before.json [after.json] -> markdown table (medians; with multiplier if after given)
import { readFileSync } from "node:fs"
const [a, b] = process.argv.slice(2).map((f) => f && JSON.parse(readFileSync(f, "utf8")))
const cols = [["ttfb", "TTFB ms"], ["fcp", "FCP ms"], ["lcp", "LCP ms"], ["cls", "CLS"], ["tbt", "TBT ms"], ["mainthread", "Main-thread ms"], ["requests", "Requests"], ["thirdPartyReqs", "3rd-party reqs"], ["jsKB", "JS KB (gz)"], ["jsDecodedKB", "JS KB (decoded)"], ["cssKB", "CSS KB"], ["imgKB", "Img KB"], ["fontKB", "Font KB"], ["totalKB", "Total KB"]]
const f = (v, k) => (v == null ? "-" : k === "cls" ? v.toFixed(3) : v >= 100 ? Math.round(v) : v.toFixed(1))
const out = []
out.push(`| Page | ${cols.map((c) => c[1]).join(" | ")} |`, `|---|${cols.map(() => "---").join("|")}|`)
for (const page of Object.keys(a)) {
  out.push(`| ${page} | ${cols.map(([k]) => (b ? `${f(a[page][k], k)} → ${f(b[page]?.[k], k)}${a[page][k] > 0 && b[page]?.[k] > 0 && k !== "cls" ? ` (${(a[page][k] / b[page][k]).toFixed(1)}x)` : ""}` : f(a[page][k], k))).join(" | ")} |`)
}
console.log(out.join("\n"))
