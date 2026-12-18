import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import nextConfig from "../../../next.config";
import { legacyRedirects } from "@/lib/legacy-redirects";

const root = join(__dirname, "../../..");
const postSlugs = new Set(readdirSync(join(root, "content/posts")).map((f) => f.replace(/\.mdx?$/, "")));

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
});
