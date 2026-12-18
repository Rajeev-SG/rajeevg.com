import { createHash } from "node:crypto"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"

import { visit } from "unist-util-visit"

// Mermaid diagrams are rendered to SVG once, at authoring time (scripts/render-mermaid.mjs),
// and stored in content/diagrams/<hash>.json. The build substitutes them so the browser never
// needs the Mermaid runtime. A diagram with no cached SVG falls back to client rendering.

export function diagramKey(code: string) {
  return createHash("sha1").update(code.replace(/\s+$/, "")).digest("hex").slice(0, 16)
}

const DIAGRAM_DIR = path.join(process.cwd(), "content", "diagrams")

type HastNode = { type: string; tagName?: string; properties?: Record<string, unknown>; children?: HastNode[]; value?: string }

function textOf(node: HastNode): string {
  if (node.type === "text") return node.value ?? ""
  return (node.children ?? []).map(textOf).join("")
}

function isMermaidCode(node: HastNode) {
  const cls = node.properties?.className
  return node.tagName === "code" && Array.isArray(cls) && cls.includes("language-mermaid")
}

export function rehypeMermaidCached() {
  return (tree: HastNode) => {
    visit(tree as never, "element", (node: HastNode, index: number | undefined, parent: HastNode | undefined) => {
      if (node.tagName !== "pre" || !parent || index === undefined) return
      const code = (node.children ?? []).find(isMermaidCode)
      if (!code) return
      const file = path.join(DIAGRAM_DIR, `${diagramKey(textOf(code))}.json`)
      if (!existsSync(file)) return
      const svg = JSON.parse(readFileSync(file, "utf8")) as HastNode
      parent.children![index] = {
        type: "element",
        tagName: "pre",
        properties: { className: ["mermaid"], dataProcessed: "true" },
        children: [svg],
      }
    })
  }
}
