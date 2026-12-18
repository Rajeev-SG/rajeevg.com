import { describe, expect, it } from "vitest";

import nextConfig from "../../../next.config";
import { isNegotiablePublicPath } from "@/lib/negotiable-paths";

// /solutions/decoded is the legacy testing mirror for Paid Media Decoded,
// which now lives canonically at https://paidmediadecoded.com/. Pin the 301
// redirect rules, ensure the old proxy rewrites stay removed (no duplicate
// content), and keep content negotiation off for these paths.
const CANONICAL_ORIGIN = "https://paidmediadecoded.com";

type Rule = { source: string; destination: string; statusCode?: number; permanent?: boolean };

async function beforeFiles(): Promise<Rule[]> {
  const rewrites = nextConfig.rewrites;
  if (typeof rewrites !== "function") throw new Error("rewrites must be a function");
  const result: unknown = await rewrites();
  if (typeof result !== "object" || result === null || !("beforeFiles" in result)) return [];
  const group = (result as { beforeFiles: unknown }).beforeFiles;
  return Array.isArray(group) ? (group as Rule[]) : [];
}

async function redirects(): Promise<Rule[]> {
  const fn = nextConfig.redirects;
  if (typeof fn !== "function") throw new Error("redirects must be a function");
  const result: unknown = await fn();
  return Array.isArray(result) ? (result as Rule[]) : [];
}

describe("the /solutions/decoded route", () => {
  it("301-redirects the bare path and every subpath to paidmediadecoded.com", async () => {
    const rules = await redirects();
    expect(rules).toContainEqual({
      source: "/solutions/decoded",
      destination: `${CANONICAL_ORIGIN}/`,
      statusCode: 301,
    });
    expect(rules).toContainEqual({
      source: "/solutions/decoded/:path*",
      destination: `${CANONICAL_ORIGIN}/:path*`,
      statusCode: 301,
    });
  });

  it("no longer proxies /solutions/decoded via beforeFiles rewrites", async () => {
    const rules = await beforeFiles();
    const sources = rules.map((r) => r.source);
    expect(sources).not.toContain("/solutions/decoded");
    expect(sources).not.toContain("/solutions/decoded/:path*");
  });

  it("is never content-negotiated", () => {
    expect(isNegotiablePublicPath("/solutions/decoded")).toBe(false);
    expect(isNegotiablePublicPath("/solutions/decoded/learn/the-ad-auction")).toBe(false);
    expect(isNegotiablePublicPath("/solutions/llm-pareto-frontier")).toBe(true);
  });
});
