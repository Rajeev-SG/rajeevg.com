import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import GithubSlugger from "github-slugger";
import { describe, expect, it } from "vitest";

import nextConfig from "../../../next.config";
import { legacyRedirects } from "@/lib/legacy-redirects";

const root = join(__dirname, "../../..");
const postFiles = readdirSync(join(root, "content/posts")).filter((f) => /\.mdx?$/.test(f));
// File names and slugs can differ, so read the frontmatter slug.
const postText = new Map(
  postFiles.map((f) => {
    const text = readFileSync(join(root, "content/posts", f), "utf8");
    return [/^slug:\s*"?([^"\n]+)"?\s*$/m.exec(text)?.[1].trim() ?? f.replace(/\.mdx?$/, ""), text] as const;
  }),
);
const postSlugs = new Set(postText.keys());

/** Heading ids exactly as rehype-slug (github-slugger) produces them. */
function headingIds(text: string): Set<string> {
  const slugger = new GithubSlugger();
  const ids = new Set<string>();
  let fenced = false;
  for (const line of text.split("\n")) {
    if (line.trim().startsWith("```")) fenced = !fenced;
    if (fenced) continue;
    const m = /^#{2,6} (.+)$/.exec(line);
    if (m) ids.add(slugger.slug(m[1].replace(/\*\*|`/g, "")));
  }
  return ids;
}

describe("legacy redirects", () => {
  it("are all permanent 301s and wired into next.config", async () => {
    const rules = (await nextConfig.redirects!()) as { source: string; destination: string; statusCode?: number }[];
    for (const r of legacyRedirects) {
      expect(r.statusCode).toBe(301);
      expect(rules).toContainEqual(r);
    }
  });

  it("have unique sources and never chain into each other", () => {
    const sources = legacyRedirects.map((r) => r.source);
    expect(new Set(sources).size).toBe(sources.length);
    for (const r of legacyRedirects) {
      expect(sources).not.toContain(r.destination.split("#")[0]);
    }
  });

  it("never redirect a URL that still has a live page", () => {
    for (const r of legacyRedirects) {
      const blog = /^\/blog\/([^/]+)$/.exec(r.source)?.[1];
      if (blog) expect(postSlugs.has(blog), `${r.source} still has a post file`).toBe(false);
      const sol = /^\/solutions\/([^/]+)$/.exec(r.source)?.[1];
      if (sol) expect(existsSync(join(root, "src/app/solutions", sol)), `${r.source} still has a route`).toBe(false);
    }
  });

  it("point at a post or route that exists", () => {
    for (const r of legacyRedirects) {
      const path = r.destination.split("#")[0];
      if (!path.startsWith("/")) continue; // external, e.g. paidmediadecoded.com
      const blog = /^\/blog\/([^/]+)$/.exec(path)?.[1];
      if (blog) {
        expect(postSlugs.has(blog), `${r.destination} has no post`).toBe(true);
        continue;
      }
      const sol = /^\/solutions\/([^/]+)$/.exec(path)?.[1];
      if (sol) expect(existsSync(join(root, "src/app/solutions", sol)), `${r.destination} has no route`).toBe(true);
    }
  });

  it("land on an anchor that exists in the destination post", () => {
    for (const r of legacyRedirects) {
      const [path, anchor] = r.destination.split("#");
      const blog = /^\/blog\/([^/]+)$/.exec(path)?.[1];
      if (!blog || !anchor) continue;
      expect(headingIds(postText.get(blog) ?? "").has(anchor), `${r.destination} has no heading #${anchor}`).toBe(true);
    }
  });

  it("fold each retired solution into a card that exists on the earlier-products page", () => {
    const page = readFileSync(join(root, "src/app/solutions/earlier-products/page.tsx"), "utf8");
    for (const r of legacyRedirects.filter((x) => x.destination.startsWith("/solutions/earlier-products#"))) {
      const anchor = r.destination.split("#")[1];
      expect(page.includes(`"${anchor}"`), `${anchor} is not listed on the earlier-products page`).toBe(true);
    }
  });
});
