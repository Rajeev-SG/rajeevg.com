#!/usr/bin/env node
// Render every ```mermaid block in content/posts to SVG (hast JSON) in content/diagrams.
// Needs a Playwright chromium locally (rehype-mermaid). Run after editing a diagram:
//   node scripts/render-mermaid.mjs
import { createHash } from "node:crypto"
import { mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs"
import path from "node:path"
import { unified } from "unified"
import rehypeMermaid from "rehype-mermaid"

const root = process.cwd()
const posts = path.join(root, "content", "posts")
const out = path.join(root, "content", "diagrams")
mkdirSync(out, { recursive: true })
const key = (code) => createHash("sha1").update(code.replace(/\s+$/, "")).digest("hex").slice(0, 16)
const theme = { flowchart: { wrappingWidth: 1000 }, theme: "base", fontFamily: "Geist, sans-serif", themeVariables: { primaryColor: "#ffffff", primaryTextColor: "#111111", primaryBorderColor: "#e5e7eb", lineColor: "#9ca3af", background: "transparent" } }

const blocks = new Map()
for (const f of readdirSync(posts).filter((f) => /\.mdx?$/.test(f))) {
  const src = readFileSync(path.join(posts, f), "utf8")
  for (const m of src.matchAll(/^```mermaid[^\n]*\n([\s\S]*?)^```/gm)) blocks.set(key(m[1]), m[1].replace(/\s+$/, ""))
}
for (const [k, code] of blocks) {
  const file = path.join(out, `${k}.json`)
  if (existsSync(file) && !process.argv.includes("--force")) continue
  const tree = { type: "root", children: [{ type: "element", tagName: "pre", properties: {}, children: [{ type: "element", tagName: "code", properties: { className: ["language-mermaid"] }, children: [{ type: "text", value: code }] }] }] }
  await unified().use(rehypeMermaid, { strategy: "inline-svg", mermaidConfig: theme, css: new URL("./fonts/geist.css", import.meta.url) }).run(tree)
  const node = tree.children[0]
  if (node.tagName !== "svg") throw new Error(`diagram ${k} did not render to svg (got ${node.tagName})`)
  // unique ids: every standalone render is "mermaid-0", and its <style> is scoped by that id
  writeFileSync(file, JSON.stringify(node).replaceAll("mermaid-0", `mermaid-${k}`))
  console.log("rendered", k, JSON.stringify(node).length, "bytes")
}
console.log(blocks.size, "diagrams")
