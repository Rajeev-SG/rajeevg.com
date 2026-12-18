/**
 * Permanent (301) redirects for URLs that were merged into another page.
 *
 * Rule: nothing is deleted without an entry here. `next.config.ts` spreads
 * `legacyRedirects` into its redirects(); the sitemap and the static-params
 * generators read `redirectedSolutionSlugs` so a redirected URL is never
 * advertised or built.
 *
 * Add new phases by appending to the arrays below, never by editing old rows.
 */
export type LegacyRedirect = { source: string; destination: string; statusCode: 301 }

const to = (source: string, destination: string): LegacyRedirect => ({ source, destination, statusCode: 301 })

/** Phase 1: duplicate Pareto page, Pareto write-up folded in, browser benchmark pages merged. */
export const phase1Redirects: LegacyRedirect[] = [
  to("/solutions/pareto-frontier", "/solutions/llm-pareto-frontier"),
  to("/blog/why-i-built-an-llm-pareto-frontier", "/solutions/llm-pareto-frontier#why-and-how"),
  to("/solutions/web-automation-microbenchmarks", "/blog/web-automation-microbenchmarks"),
]

export const legacyRedirects: LegacyRedirect[] = [...phase1Redirects]

/** Slugs under /solutions/ that now redirect and must not be built or listed. */
export const redirectedSolutionSlugs: ReadonlySet<string> = new Set(
  legacyRedirects
    .map((r) => /^\/solutions\/([^/]+)$/.exec(r.source)?.[1])
    .filter((slug): slug is string => Boolean(slug)),
)

/** Blog slugs that now redirect. */
export const redirectedBlogSlugs: ReadonlySet<string> = new Set(
  legacyRedirects
    .map((r) => /^\/blog\/([^/]+)$/.exec(r.source)?.[1])
    .filter((slug): slug is string => Boolean(slug)),
)
