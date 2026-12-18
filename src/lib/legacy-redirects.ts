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

/** Phase 2: 39 posts consolidated into five guides; each lands on its section. */
export const phase2Redirects: LegacyRedirect[] = [
  to("/blog/i-made-glm-5-3-flash-faster-but-kept-cheap-routing", "/blog/how-i-ran-qwen-locally-inside-codex#cheaper-hosted-models-glm-53-flash-routing"),
  to("/blog/how-i-moved-codex-work-onto-glm-workers", "/blog/how-i-ran-qwen-locally-inside-codex#move-agent-work-onto-cheap-workers"),
  to("/blog/one-agent-two-models", "/blog/how-i-ran-qwen-locally-inside-codex#one-agent-two-models"),
  to("/blog/one-door-for-every-token", "/blog/how-i-ran-qwen-locally-inside-codex#one-gateway-for-every-token"),
  to("/blog/how-i-built-an-openrouter-backed-ai-team", "/blog/how-i-ran-qwen-locally-inside-codex#an-openrouter-backed-ai-team"),
  to("/blog/how-i-split-sol-planning-from-opencode-go-execution", "/blog/how-i-ran-qwen-locally-inside-codex#plan-with-one-model-execute-with-another"),
  to("/blog/token-maxxing-getting-more-useful-ai-work-for-less-money", "/blog/cut-ai-agent-costs-tokens-subagents-and-ci#spend-tokens-where-they-matter"),
  to("/blog/what-551-codex-sessions-reveal-about-real-ai-work", "/blog/cut-ai-agent-costs-tokens-subagents-and-ci#what-551-agent-sessions-showed"),
  to("/blog/codex-subagent-cost-control", "/blog/cut-ai-agent-costs-tokens-subagents-and-ci#subagents-when-to-delegate-and-how-to-bound-them"),
  to("/blog/how-i-made-codex-subagents-measurable", "/blog/cut-ai-agent-costs-tokens-subagents-and-ci#make-subagent-work-measurable"),
  to("/blog/i-stopped-paying-ai-agents-to-wait-for-ci", "/blog/cut-ai-agent-costs-tokens-subagents-and-ci#stop-paying-agents-to-wait-for-ci"),
  to("/blog/how-i-stopped-my-cloud-agents-burning-tokens", "/blog/cut-ai-agent-costs-tokens-subagents-and-ci#idle-agents-should-cost-nothing"),
  to("/blog/the-agent-telemetry-stack", "/blog/cut-ai-agent-costs-tokens-subagents-and-ci#the-telemetry-stack-behind-the-numbers"),
  to("/blog/why-i-made-my-agent-token-usage-public", "/blog/cut-ai-agent-costs-tokens-subagents-and-ci#publishing-usage-without-publishing-prompts"),
  to("/blog/your-mac-as-an-ai-operations-centre", "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#your-mac-as-the-operations-centre"),
  to("/blog/control-ai-agents-by-talking-to-chatgpt-live", "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#control-agents-by-talking-to-chatgpt-or-claude"),
  to("/blog/how-i-built-a-chatgpt-controlled-remote-coding-workflow", "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#chatgpt-as-the-remote-task-controller"),
  to("/blog/chatgpt-controller-github-memory-glm-worker", "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#one-issue-one-branch-one-pull-request"),
  to("/blog/building-a-two-agent-personal-cloud", "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#a-two-agent-personal-cloud-on-a-server"),
  to("/blog/how-i-built-one-control-room-for-six-ai-agents", "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#one-control-room-for-six-agents"),
  to("/blog/how-i-got-four-ai-agents-talking-to-each-other", "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#getting-agents-to-talk-to-each-other"),
  to("/blog/multi-agent-execution-behind-one-rebuild", "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#one-rebuild-across-three-models"),
  to("/blog/the-multi-agent-journey-what-survived-contact-with-reality", "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#what-survived-contact-with-reality"),
  to("/blog/agent-ops-for-people-who-dont-run-infrastructure", "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#agent-operations-without-the-infrastructure-jargon"),
  to("/blog/why-agent-systems-become-slow-expensive-and-fragile", "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#why-agent-systems-get-slow-expensive-and-fragile"),
  to("/blog/why-my-ai-assistant-kept-forgetting-what-it-already-knew", "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#why-the-assistant-kept-forgetting"),
  to("/blog/project-recall-find-what-you-already-made", "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#find-what-you-already-made"),
  to("/blog/building-maintainable-knowledge-systems", "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#knowledge-systems-agents-can-trust"),
  to("/blog/from-ai-pilots-to-business-value", "/blog/ai-agents-for-agencies-and-businesses-what-to-automate#start-with-one-working-use-case"),
  to("/blog/what-should-be-an-agent", "/blog/ai-agents-for-agencies-and-businesses-what-to-automate#what-should-be-an-agent"),
  to("/blog/ai-for-agency-operations", "/blog/ai-agents-for-agencies-and-businesses-what-to-automate#seven-workflows-for-agency-operations"),
  to("/blog/proof-not-prompts", "/blog/ai-agents-for-agencies-and-businesses-what-to-automate#proof-not-prompts"),
  to("/blog/from-idea-to-live-site-with-an-agent-friendly-stack", "/blog/ai-agents-for-agencies-and-businesses-what-to-automate#from-idea-to-a-live-site-with-an-agent"),
  to("/blog/what-a-75-100-agent-readiness-score-means-for-rajeevg-com", "/blog/ai-agents-for-agencies-and-businesses-what-to-automate#is-your-site-ready-for-agents"),
  to("/blog/why-browser-consent-and-source-blending-make-marketing-measurement-harder", "/blog/marketing-measurement-ga4-consent-and-tagging#why-measurement-is-harder-than-it-looks"),
  to("/blog/how-we-built-a-consented-first-party-analytics-stack", "/blog/marketing-measurement-ga4-consent-and-tagging#a-consented-first-party-analytics-stack"),
  to("/blog/how-we-finished-the-ga4-property-setup-on-rajeevg-com", "/blog/marketing-measurement-ga4-consent-and-tagging#finishing-the-ga4-property-setup"),
  to("/blog/agentic-web-analytics-implementation", "/blog/marketing-measurement-ga4-consent-and-tagging#letting-agents-implement-analytics"),
  to("/blog/agentic-data-collection-and-warehousing", "/blog/marketing-measurement-ga4-consent-and-tagging#collection-warehousing-and-when-the-heavy-stack-is-wrong"),
]

/** Phase 2b: two measurement posts moved to Paid Media Decoded (live since 18 Dec 2026). */
export const phase2bRedirects: LegacyRedirect[] = [
  to("/blog/when-not-to-use-server-side-tagging", "https://paidmediadecoded.com/articles/server-side-tagging-when-it-pays/"),
  to("/blog/how-google-ads-cross-account-conversion-tracking-credits-the-right-account", "https://paidmediadecoded.com/articles/google-ads-cross-account-conversion-credit/"),
]

/** Phase 3: twelve solutions with little traffic folded into the earlier-products page. */
export const phase3Redirects: LegacyRedirect[] = [
  to("/solutions/agent-operations-control-plane", "/solutions/earlier-products#agent-operations-control-plane"),
  to("/solutions/agent-routing-and-lifecycle-system", "/solutions/earlier-products#agent-routing-and-lifecycle-system"),
  to("/solutions/global-measurement-governance-system", "/solutions/earlier-products#global-measurement-governance-system"),
  to("/solutions/media-qa-attribution-toolkit", "/solutions/earlier-products#media-qa-attribution-toolkit"),
  to("/solutions/ai-assisted-product-definition-system", "/solutions/earlier-products#ai-assisted-product-definition-system"),
  to("/solutions/coding-agent-observatory", "/solutions/earlier-products#coding-agent-observatory"),
  to("/solutions/model-routing-performance-lab", "/solutions/earlier-products#model-routing-performance-lab"),
  to("/solutions/local-llm-lab", "/solutions/earlier-products#local-llm-lab"),
  to("/solutions/open-gtm-index", "/solutions/earlier-products#open-gtm-index"),
  to("/solutions/model-intelligence-maintainer", "/solutions/earlier-products#model-intelligence-maintainer"),
  to("/solutions/creative-observatory", "/solutions/earlier-products#creative-observatory"),
  to("/solutions/agent-orchestra", "/solutions/earlier-products#agent-orchestra"),
]

export const legacyRedirects: LegacyRedirect[] = [...phase1Redirects, ...phase2Redirects, ...phase2bRedirects, ...phase3Redirects]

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
