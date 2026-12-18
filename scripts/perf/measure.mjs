#!/usr/bin/env node
// Perf harness: drives the chrome-devtools-mcp CLI (isolated headless Chrome),
// records a trace per run (reload, throttled), parses the trace file, prints medians.
// Usage: node scripts/perf/measure.mjs <label> [--base https://rajeevg.com] [--runs 3] [--profiles mobile,desktop] [--paths /,/x]
import { execFileSync } from "node:child_process"
import { gunzipSync } from "node:zlib"
import { readFileSync, writeFileSync, mkdirSync } from "node:fs"

const args = process.argv.slice(2)
const label = args[0] ?? "run"
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i > 0 ? args[i + 1] : d }
const base = opt("base", "https://rajeevg.com")
const runs = Number(opt("runs", 3))
const profiles = opt("profiles", "mobile,desktop").split(",")
const paths = opt("paths", "/,/solutions/llm-pareto-frontier,/blog/how-i-ran-qwen-locally-inside-codex,/solutions/earlier-products").split(",")
const out = opt("out", "/tmp/perf")
mkdirSync(out, { recursive: true })

const PROFILE = {
  mobile: ["--viewport", "412x823x1.75,mobile,touch", "--cpuThrottlingRate", "4", "--networkConditions", "Slow 4G"],
  desktop: ["--viewport", "1350x940x1", "--cpuThrottlingRate", "1"],
}
const cli = (...a) => execFileSync("chrome-devtools", a, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 28, timeout: 170000 })
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null }

function parse(file, url) {
  const t = JSON.parse(gunzipSync(readFileSync(file)).toString())
  const ev = t.traceEvents ?? t
  const nav = ev.filter((e) => e.name === "navigationStart" && e.args?.data?.documentLoaderURL?.startsWith(url.split("?")[0]) ).pop() ?? ev.filter((e) => e.name === "navigationStart").pop()
  const t0 = nav.ts, frame = nav.args.frame
  const ms = (ts) => (ts - t0) / 1000
  const fcp = ev.find((e) => e.name === "firstContentfulPaint" && e.args?.frame === frame)
  const lcps = ev.filter((e) => e.name === "largestContentfulPaint::Candidate" && e.args?.frame === frame && e.ts >= t0)
  const lcp = lcps.at(-1)
  let cls = 0
  for (const e of ev) if (e.name === "LayoutShift" && e.args?.data && !e.args.data.had_recent_input && e.args.data.is_main_frame) cls += e.args.data.score
  const reqs = new Map()
  for (const e of ev) {
    const d = e.args?.data
    if (!d?.requestId) continue
    const r = reqs.get(d.requestId) ?? {}
    if (e.name === "ResourceSendRequest") { r.url = d.url; r.start = e.ts }
    if (e.name === "ResourceReceiveResponse") { r.mime = d.mimeType; r.status = d.statusCode; r.resp = e.ts; r.cached = d.fromCache }
    if (e.name === "ResourceFinish") { r.bytes = d.encodedDataLength; r.decoded = d.decodedBodyLength; r.done = e.ts }
    reqs.set(d.requestId, r)
  }
  const rs = [...reqs.values()].filter((r) => r.url && r.start >= t0 && !r.url.startsWith("data:"))
  const doc = rs.find((r) => r.mime === "text/html") 
  const ttfb = doc?.resp ? ms(doc.resp) : null
  const kind = (r) => /javascript/.test(r.mime ?? "") ? "js" : /css/.test(r.mime ?? "") ? "css" : /^image\//.test(r.mime ?? "") ? "img" : /font/.test(r.mime ?? "") ? "font" : /html/.test(r.mime ?? "") ? "html" : "other"
  const sum = { js: 0, css: 0, img: 0, font: 0, html: 0, other: 0 }
  const jsDecoded = rs.filter((r) => kind(r) === "js").reduce((a, r) => a + (r.decoded ?? 0), 0)
  for (const r of rs) sum[kind(r)] += r.bytes ?? 0
  const total = Object.values(sum).reduce((a, b) => a + b, 0)
  const tp = rs.filter((r) => { try { return new URL(r.url).host.replace(/^www\./, "") !== new URL(url).host.replace(/^www\./, "") } catch { return false } }).length
  // main thread
  const mt = ev.find((e) => e.name === "thread_name" && e.args?.name === "CrRendererMain" && e.pid === nav.pid)
  const tasks = ev.filter((e) => e.name === "RunTask" && e.ph === "X" && e.pid === mt?.pid && e.tid === mt?.tid && e.ts >= t0)
  const fcpTs = fcp?.ts ?? t0
  const end = Math.max(...tasks.map((e) => e.ts + e.dur))
  let tbt = 0, busy = 0
  for (const k of tasks) { busy += k.dur / 1000; if (k.ts + k.dur > fcpTs) tbt += Math.max(0, k.dur / 1000 - 50) }
  return { ttfb, fcp: fcp ? ms(fcp.ts) : null, lcp: lcp ? ms(lcp.ts) : null, cls, tbt, mainthread: busy, requests: rs.length, jsKB: sum.js / 1024, jsDecodedKB: jsDecoded / 1024, cssKB: sum.css / 1024, imgKB: sum.img / 1024, fontKB: sum.font / 1024, htmlKB: sum.html / 1024, totalKB: total / 1024, thirdPartyReqs: tp }
}

const results = {}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
for (const prof of profiles) {
  for (const p of paths) {
    const url = base + p
    const rows = []
    for (let i = 0; i < runs + 1; i++) {
      // fresh isolated Chrome profile per run = cold HTTP cache, cold connections
      try { cli("stop") } catch {}
      cli("start", "--isolated", "--headless=true")
      cli("new_page", "about:blank")
      cli("emulate", "1", ...PROFILE[prof])
      const f = `${out}/${label}-${prof}-${p.replace(/\W+/g, "_")}-${i}.json.gz`
      cli("performance_start_trace", "1", "--reload", "false", "--autoStop", "false")
      cli("navigate_page", "1", "--url", url)
      await sleep(prof === "mobile" ? 4000 : 2500)
      cli("performance_stop_trace", "1", "--filePath", f)
      if (i === 0) continue // warm-up (CDN edge cache), discarded
      try { rows.push(parse(f, url)) } catch (e) { console.error("parse fail", url, e.message) }
    }
    const keys = Object.keys(rows[0] ?? {})
    results[`${prof} ${p}`] = Object.fromEntries(keys.map((k) => [k, median(rows.map((r) => r[k]).filter((v) => v != null))]))
    console.error(prof, p, JSON.stringify(results[`${prof} ${p}`]))
  }
}
writeFileSync(`${out}/${label}.json`, JSON.stringify(results, null, 2))
console.log(JSON.stringify(results, null, 2))
