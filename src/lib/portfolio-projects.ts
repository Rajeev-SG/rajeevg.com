export type PortfolioProject = {
  slug: string
  title: string
  category: string
  tagline: string
  summary: string
  howItWorks: string
  imagePath: string
  imageAlt: string
  liveUrl?: string
  liveLabel?: string
  githubUrl?: string
  lastUpdated: string
  tech: string[]
  repoVisibility: "PUBLIC" | "PRIVATE"
  inclusionReason: string
  detailLinks?: { label: string; href: string }[]
  editableAsset?: { label: string; href: string }
}

export const currentSolutions: PortfolioProject[] = [
  {
    slug: "agent-team",
    title: "Agent Team",
    category: "AI & Agent Systems",
    tagline: "Talk to a team of AI agents from the ChatGPT or Claude voice chat you already use.",
    summary: "A starter team of AI agents for a small business (assistant, ops, research, marketing) that you run by voice, with approvals before anything goes out.",
    howItWorks: "Paste one link into your AI agent and it sets up the connector; a managed, hosted version is in early access.",
    imagePath: "/images/solutions/agent-team.png",
    imageAlt: "Agent Team landing page: a voice chat sends tasks to Ops and Marketing agents.",
    liveUrl: "/solutions/agent-team",
    liveLabel: "Explore Agent Team",
    githubUrl: "https://github.com/Rajeev-SG/orca-connect",
    lastUpdated: "2026-12-19",
    tech: ["MCP", "Voice", "Agent orchestration"],
    repoVisibility: "PUBLIC",
    inclusionReason: "Early-access managed service built on the open-source orca-connect connector.",
  },
  {
    slug: "signal-room",
    title: "Signal Room",
    category: "Martech & Measurement",
    tagline: "Three campaigns show the same 38% drop in reported conversions. Can you work out why?",
    summary: "An interactive investigation into three simulated paid-media incidents.",
    howItWorks: "Replay each timeline, compare ad clicks, store orders and reported conversions, then choose a diagnosis.",
    imagePath: "/images/solutions/signal-room.webp",
    imageAlt: "An amber beam of light refracting through three optical glass panes.",
    liveUrl: "/solutions/signal-room",
    liveLabel: "Open Signal Room",
    lastUpdated: "2026-11-20",
    tech: ["Next.js", "React", "TypeScript"],
    repoVisibility: "PUBLIC",
    inclusionReason: "Playable demonstration of diagnosing paid-media measurement and performance problems.",
  },
  {
    slug: "gog-marketing",
    title: "gog-marketing",
    category: "Martech & Measurement",
    tagline: "Google marketing and analytics workflows without the cloud setup headache.",
    summary: "Marketer-friendly access to Google Workspace and marketing tools, with centrally managed connections and controlled agent access.",
    howItWorks: "Extends the standard gog engine with Google Analytics, Google Ads, Google Tag Manager, Search Console and BigQuery capabilities, plus an access and permissions interface.",
    imagePath: "/images/solutions/gog-marketing.png",
    imageAlt: "gog-marketing home interface showing connected accounts and controlled access to Google tools.",
    liveUrl: "/solutions/gog-marketing",
    liveLabel: "Explore gog-marketing",
    githubUrl: "https://github.com/Rajeev-SG/gog-marketing",
    lastUpdated: "2026-10-12",
    tech: ["Google Workspace", "Marketing APIs", "Agent access"],
    repoVisibility: "PUBLIC",
    inclusionReason: "Public gog extension with marketing API capabilities and a marketer-friendly access interface.",
  },
  {
    slug: "ai-discovery",
    title: "AI Discovery Intelligence",
    category: "Martech & Measurement",
    tagline:
      "A source-backed view of how consumer AI surfaces find, retrieve, cite and recommend brands \u2014 and which marketing actions the evidence actually supports.",
    summary:
      "Thirty-five consumer AI surfaces \u2014 ChatGPT, Gemini, AI Overviews, Perplexity, Doubao, NAVER and the rest \u2014 tracked for the mechanics that decide brand visibility: retrieval triggers, source selection, citation behaviour, crawl and index controls, and commerce surfaces. Every displayed field is labelled by what it is: documented mechanism, observed behaviour, editorial interpretation or recommended experiment. Unknown stays unknown, and findings assigned to the wrong question are treated as a defect, not a nuance.",
    howItWorks:
      "A Dagster-driven acquisition lane captures configured sources into private snapshots; Instructor/Pydantic extraction over OpenRouter produces quote-verified claims with provenance flags that distinguish machine extraction from human review. A deterministic change-event lane and a reconciliation layer feed a FastAPI evidence API, which the Next.js observation plane reads for search, facets, comparison, evidence drill-down and an honest gaps list.",
    imagePath: "/images/solutions/ai-discovery-intelligence.svg",
    imageAlt:
      "AI Discovery Intelligence observation plane showing a platform comparison with evidence-backed fields, an explicit unknown gap and a sourced claim drill-down.",
    liveUrl: "/solutions/ai-discovery",
    liveLabel: "Open the observation plane",
    githubUrl: "https://github.com/Rajeev-SG/ai-discovery-intelligence",
    lastUpdated: "2026-09-27",
    tech: ["Next.js", "FastAPI", "PostgreSQL", "Dagster", "OpenRouter", "provenance"],
    repoVisibility: "PUBLIC",
    inclusionReason:
      "Live evidence-backed product with an honest provenance model: extraction flags never claim human review, counts deduplicate before display, and unsupported recommendations are refused rather than published.",
  },
  {
    slug: "capability-explorer",
    title: "Ad Platform Capability Explorer",
    category: "Martech & Measurement",
    tagline:
      "Qualified planner answers for advertising-platform capabilities: supported / conditional / unknown, with conditions, evidence basis and a verification date, over a searchable master table of the published corpus.",
    summary:
      "Answers the planner question \u201ccan I do X on platform Y, in market Z, with this objective and control level, and under what conditions?\u201d with a dated, qualified answer rather than a bare yes/no. Control, signal and automation stay distinct; unknown stays unknown. A deliberate unresolved question abstains instead of guessing, and cross-platform comparisons never assert that two vendor concepts are the same.",
    howItWorks:
      "Official vendor documentation is extracted into a provenance-first capability corpus (normalised facts plus a source id, evidence pointer and verification date; raw snapshots stay private). The explorer reads the published dataset over raw.githubusercontent.com with a bundled reviewed seed as the guaranteed render path, answers the three reviewed launch questions from a human-reviewed Stage-1 slice, and browses the full corpus in a virtualised TanStack Table with client-side search and filters.",
    imagePath: "/images/solutions/capability-explorer.svg",
    imageAlt:
      "A qualified planner answer showing the conditional outcome, its optimisation-signal control mode, prerequisite and evidence date, above a master table of capabilities with control, availability and evidence-basis columns.",
    liveUrl: "/solutions/capability-explorer",
    liveLabel: "Open the explorer",
    githubUrl: "https://github.com/Rajeev-SG/ad-platform-intelligence",
    lastUpdated: "2026-09-19",
    tech: ["Next.js", "TanStack Table", "TanStack Virtual", "TypeScript", "Vitest", "Playwright", "provenance"],
    repoVisibility: "PUBLIC",
    inclusionReason:
      "Public pipeline and dataset with a reviewed semantic slice, deterministic quality gates and a live explorer; qualified answers are evidenced, not asserted.",
  },
  {
    slug: "agentic-media",
    title: "Agentic Media",
    category: "AI & Agent Systems",
    tagline: "Twenty-nine finished short-form videos from five agent-built experiments, judged on the finished film.",
    summary:
      "A wall of every vertical video produced by the agentic media experiments: fourteen programmatic animation engines on one brief, six free pipelines on the same script, a series rebuilt from saved techniques, three narrated explainers, and autonomous brand pipelines. Each film is shown with the poster, preview and master that were actually rendered, next to the engine, render time, narration stack and agent skill that produced it.",
    howItWorks:
      "A shared brief goes to each engine, an agent records the render time and inspects frames, and the finished film is re-rendered until it holds up. Posters, previews, contact sheets and H.264 masters are published from the production folders to an asset Worker, so the page shows the delivered film rather than a screenshot of a tool.",
    imagePath: "/images/solutions/agentic-media.jpg",
    imageAlt: "Contact sheet of frames from the twenty-nine agentic media films, showing animated explainers, hand-built canvas reels and generative brand shorts.",
    liveUrl: "/solutions/agentic-media",
    liveLabel: "Open the wall",
    lastUpdated: "2026-11-20",
    tech: ["TypeScript", "Motion Canvas", "Three.js", "HyperFrames", "Remotion", "FFmpeg", "Kokoro"],
    repoVisibility: "PRIVATE",
    inclusionReason: "Public wall of finished films, each with its engine, render time and production stack kept alongside it.",
  },
  {
    slug: "web-automation-microbenchmarks",
    title: "Web Automation Microbench",
    category: "AI & Agent Systems",
    tagline: "Head-to-head benchmarks of 33 browser automation tools on one identical task, with a second real-work ranking that reorders them.",
    summary:
      "One fixed job, one independent pass test, and 33 browser automation tools scored on the same terms. The project publishes two leaderboards that deliberately disagree: fast-path speed and cost on a controlled microbenchmark, and real-work capability on 11 harvested browser tasks. The fastest tool on the toy task is among the weakest on real work.",
    howItWorks:
      "A shared Python benchlib owns the task text, timer, token accounting and result schema, so each tool is a small adapter and nothing else. Pass or fail is decided by separate code reading the page and the app state, never the agent's own claim. Failed runs are kept, screened at two reps and promoted to five so a single lucky rep cannot inflate reliability.",
    imagePath: "/images/solutions/web-automation-microbenchmarks.svg",
    imageAlt: "Leaderboard diagram showing browser automation tools ranked by median task time, with a second ranking for real-work capability.",
    liveUrl: "/solutions/web-automation-leaderboard",
    liveLabel: "Open the leaderboard",
    githubUrl: "https://github.com/Rajeev-SG/web-automation-microbench",
    lastUpdated: "2026-09-13",
    tech: ["Python", "OpenRouter", "Chrome DevTools Protocol", "Playwright", "CLI harnesses", "benchmarking"],
    repoVisibility: "PUBLIC",
    inclusionReason: "Public repo with reproducible adapters, raw per-run JSON, independent pass rules and a live leaderboard.",
    detailLinks: [{ label: "Read the write-up", href: "/blog/web-automation-microbenchmarks" }],
  },
  {
    slug: "agent-benchmark-matrix",
    title: "Agent Benchmark Matrix",
    category: "AI & Agent Systems",
    tagline: "A provenance-first coverage matrix of agent, computer-use and tool-use benchmarks, with harness separation and honest gaps.",
    summary:
      "A cross-model matrix that answers which relevant agent benchmarks a model has actually been evaluated on, under which harness and protocol, and what it scored. Every displayed number cites an exact source and provenance class; unlike runs are never ranked together, and missing cells stay missing rather than being filled from a neighbouring model or a different benchmark.",
    howItWorks:
      "A typed benchmark registry separates benchmark, version, subset, metric, model and harness identity, and a comparability key decides what may be ranked together. Curated results with exact source URLs and provenance classes feed a snapshot published to a dedicated data branch, with a bundled reviewed seed as the guaranteed render path. Benchmarks are tracked in a candidate registry with P0/P1/P2/rejected/superseded status so omissions stay reviewable.",
    imagePath: "/images/solutions/agent-benchmark-matrix.svg",
    imageAlt: "Coverage matrix showing models along the rows and agent benchmarks along the columns, with cells coloured by provenance class and left grey where no result has been ingested.",
    liveUrl: "/solutions/agent-benchmark-matrix",
    liveLabel: "Open the matrix",
    lastUpdated: "2026-09-13",
    tech: ["Next.js", "TypeScript", "Vitest", "Playwright", "provenance registry"],
    repoVisibility: "PUBLIC",
    inclusionReason: "Live, source-traced benchmark registry with deterministic comparability rules, validation gates and visible gaps.",
  },
  {
    slug: "llm-pareto-frontier",
    title: "LLM Pareto Frontier",
    category: "AI & Agent Systems",
    tagline: "A live quality-versus-cost map of major language models, with the efficient frontier calculated in the browser.",
    summary:
      "The dashboard joins current benchmark, price and community-preference data so model choices can be inspected as a trade-off rather than reduced to a single leaderboard. Filters expose the frontier for different model cohorts, while unmatched records remain visible instead of being silently dropped.",
    howItWorks:
      "A typed Next.js data pipeline normalises official structured feeds from Artificial Analysis, OpenRouter and LM Arena, resolves conservative model aliases, and computes the non-dominated quality-and-cost frontier. Four chart implementations make rendering weight and interaction trade-offs directly comparable.",
    imagePath: "/images/solutions/llm-pareto-frontier.svg",
    imageAlt: "LLM Pareto Frontier chart plotting model quality against cost, with efficient frontier models connected across the upper-left edge.",
    liveUrl: "/solutions/llm-pareto-frontier",
    liveLabel: "Open dashboard",
    lastUpdated: "2026-09-02",
    tech: ["Next.js", "TypeScript", "ECharts", "OpenRouter", "Artificial Analysis", "LM Arena"],
    repoVisibility: "PUBLIC",
    inclusionReason: "Live dashboard with deterministic source joins, visible provenance and tested frontier calculations.",
    detailLinks: [{ label: "Why and how I built it", href: "/solutions/llm-pareto-frontier#why-and-how" }],
    editableAsset: { label: "Download the editable draw.io source", href: "/downloads/llm-pareto-frontier-how-it-works.drawio" },
  },
  {
    slug: "agent-operations-control-plane",
    title: "Agent Operations Control Plane",
    category: "AI & Agent Systems",
    tagline: "Launchd-managed workers, an ops board, alerts, and runbooks for a personal agent fleet.",
    summary:
      "The control plane keeps multiple coding and personal agents running through launchd, exposes their state on a local ops board, raises Alertmanager alerts when something drifts, and puts the runbooks next to the alarms so a fix does not depend on memory.",
    howItWorks:
      "launchd job definitions start and restart each agent, a building-manager job checks readiness and state, Semaphore renders the operations board, Alertmanager routes alarms, and runbooks in the docs tree document the exact recovery path for each failure mode.",
    imagePath: "/images/blog/agent-control-room/agent-control-room-architecture.svg",
    imageAlt: "Control room architecture diagram showing agent telemetry flowing into a local Grafana operations room with alerts and runbooks.",
    liveUrl: "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#agent-operations-without-the-infrastructure-jargon",
    lastUpdated: "2026-08-29",
    tech: ["launchd", "Semaphore", "Alertmanager", "Grafana", "Prometheus", "runbooks"],
    repoVisibility: "PRIVATE",
    inclusionReason: "Runs on this Mac today as the operational backbone for the agent fleet.",
    detailLinks: [{ label: "Mac operations centre", href: "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#your-mac-as-the-operations-centre" }],
  },
  {
    slug: "agent-routing-and-lifecycle-system",
    title: "Agent Routing and Lifecycle System",
    category: "AI & Agent Systems",
    tagline: "Role-aware routing from the cheap workhorse to frontier help, with A2A as a discovery capability.",
    summary:
      "A thin routing layer decides which model and which agent handle each request: GLM-5.3-Flash as the workhorse, frontier models for genuinely hard work, and A2A endpoints so agents can discover each other without custom plumbing.",
    howItWorks:
      "Codex stays the primary operator, OpenCode handles fast execution, and a bounded escalation rule moves genuinely hard work to frontier models. A2A agent cards and JSON-RPC complete the discovery path between loopback agents.",
    imagePath: "/images/blog/one-agent-two-models/combined.svg",
    imageAlt: "Diagram of one agent routing work between a cheap workhorse model and a frontier model.",
    liveUrl: "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#why-agent-systems-get-slow-expensive-and-fragile",
    lastUpdated: "2026-08-29",
    tech: ["Codex", "OpenCode", "A2A", "OpenRouter", "GLM-5.3-Flash", "loopback"],
    repoVisibility: "PRIVATE",
    inclusionReason: "Daily routing system, with a public A2A mesh write-up.",
    detailLinks: [
      { label: "Multi-agent journey", href: "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#what-survived-contact-with-reality" },
      { label: "A2A mesh write-up", href: "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#getting-agents-to-talk-to-each-other" },
      { label: "Routing benchmark", href: "/blog/how-i-ran-qwen-locally-inside-codex#cheaper-hosted-models-glm-53-flash-routing" },
    ],
  },
  {
    slug: "global-measurement-governance-system",
    title: "Global Measurement Governance System",
    category: "Martech & Measurement",
    tagline: "Taxonomy, QA, and reconciliation for measurement across markets and vendors.",
    summary:
      "A governed layer that keeps taxonomy, consent, QA and vendor reconciliation aligned across markets and analytics tools. Every deployment has an owner, a review gate and a reconciliation path back to the source of truth.",
    howItWorks:
      "Structured governance artifacts define the event and taxonomy contract, automated QA compares the live implementation against it, and reconciliation flows align GA4, BigQuery, vendor pixel data and backend truth before reporting decisions are made.",
    imagePath: "/images/editorial/agentic-analytics-loop.png",
    imageAlt: "Agentic analytics loop diagram showing data flowing through collection, warehousing, QA, and reporting stages.",
    liveUrl: "/blog/marketing-measurement-ga4-consent-and-tagging#letting-agents-implement-analytics",
    lastUpdated: "2026-08-29",
    tech: ["GA4", "GTM", "BigQuery", "consent QA", "taxonomy governance", "reconciliation"],
    repoVisibility: "PRIVATE",
    inclusionReason: "Core of the agency-side measurement practice, described anonymised in the flagship articles.",
    detailLinks: [
      { label: "Agentic data collection", href: "/blog/marketing-measurement-ga4-consent-and-tagging#collection-warehousing-and-when-the-heavy-stack-is-wrong" },
      { label: "Measurement reality", href: "/blog/marketing-measurement-ga4-consent-and-tagging#why-measurement-is-harder-than-it-looks" },
    ],
  },
  {
    slug: "media-qa-attribution-toolkit",
    title: "Media QA and Attribution Reconciliation Toolkit",
    category: "Martech & Measurement",
    tagline: "Tag QA, pixel checks, and attribution reconciliation that survive consent and real browsers.",
    summary:
      "A repeatable toolkit for checking media tags, pixels and attribution claims against what actually fires in the browser, then reconciling the differences back to source data before anyone makes a spend decision.",
    howItWorks:
      "Automated browser QA exercises the real consent journey, records what tags fire, compares observed data against the vendor story, and feeds the reconciliation flows that close the gap between platform-reported and backend-measured conversions.",
    imagePath: "/images/blog/measurement-reality/source-mix-calibration.svg",
    imageAlt: "Source-mix calibration diagram comparing observed channel data with platform-reported and reconciled measurement.",
    liveUrl: "/blog/ai-agents-for-agencies-and-businesses-what-to-automate#proof-not-prompts",
    lastUpdated: "2026-08-29",
    tech: ["browser QA", "tag QA", "attribution", "GA4", "BigQuery", "reconciliation"],
    repoVisibility: "PRIVATE",
    inclusionReason: "Anonymised practitioner workflow, described in the proof and analytics flagships.",
    detailLinks: [
      { label: "Consent and measurement", href: "/blog/marketing-measurement-ga4-consent-and-tagging#why-measurement-is-harder-than-it-looks" },
    ],
  },
  {
    slug: "ai-assisted-product-definition-system",
    title: "AI-Assisted Product Definition System",
    category: "Products & Operational Tools",
    tagline: "Turns messy commercial context into PRDs, plans and scoped decisions.",
    summary:
      "A governed definition pipeline that turns business material into structured product definitions: PRDs, implementation plans and scoped decisions, each traceable back to the source context and reviewable before work starts.",
    howItWorks:
      "Source material from calls, decks and docs is turned into a knowledge layer, then structured PRD and planning flows produce definitions with explicit scope, open questions and decision gates rather than a generic document.",
    imagePath: "/images/editorial/knowledge-systems-loop.svg",
    imageAlt: "Knowledge systems loop diagram showing source material feeding a maintainable knowledge layer and review gates.",
    liveUrl: "/blog/ai-agents-for-agencies-and-businesses-what-to-automate#seven-workflows-for-agency-operations",
    lastUpdated: "2026-08-29",
    tech: ["PRD workflow", "planning flows", "knowledge layer", "review gates", "AI SDK"],
    repoVisibility: "PRIVATE",
    inclusionReason: "Operational workflow used for client-side scoping, described anonymised in the agency article.",
    detailLinks: [
      { label: "Knowledge systems article", href: "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#knowledge-systems-agents-can-trust" },
    ],
  },
  {
    slug: "coding-agent-observatory",
    title: "Coding Agent Observatory",
    category: "AI & Agent Systems",
    tagline: "Token, cost, latency and session telemetry across every coding agent I run.",
    summary:
      "The observatory normalises Codex, Claude Code, Hermes, OMP, OpenClaw and OpenCode session stores, deduplicates cumulative provider totals, and publishes both a public privacy-safe summary and a private full-detail Grafana room. Unknown values stay unknown instead of becoming zero.",
    howItWorks:
      "Python exporters read local session JSONL and SQLite, reconcile cumulative counters by provider and session, push metrics to local Prometheus and a private VictoriaMetrics deployment, and publish a small allowlisted rolling summary to Vercel Blob.",
    imagePath: "/images/blog/token-maxxing/session-token-shape.svg",
    imageAlt: "Session token shape diagram showing token usage across a coding agent session.",
    liveUrl: "https://tokenmaxxing.rajeevg.com",
    lastUpdated: "2026-08-28",
    tech: ["Python", "OpenTelemetry", "Prometheus", "VictoriaMetrics", "Grafana", "Vercel Blob"],
    repoVisibility: "PRIVATE",
    inclusionReason: "Public dashboard backed by measured session telemetry; private control room handles full detail.",
    detailLinks: [
      { label: "Private control room", href: "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#one-control-room-for-six-agents" },
      { label: "How the public feed works", href: "/blog/cut-ai-agent-costs-tokens-subagents-and-ci#publishing-usage-without-publishing-prompts" },
      { label: "Cost routing article", href: "/blog/how-i-ran-qwen-locally-inside-codex#one-gateway-for-every-token" },
    ],
  },
  {
    slug: "model-routing-performance-lab",
    title: "Model Routing Performance Lab",
    category: "AI & Agent Systems",
    tagline: "Benchmarked provider routing against measured latency, cost and quality.",
    summary:
      "A repeatable benchmark that measures what actually happens when the same work is routed through different models and provider policies, so routing decisions come from data rather than a leaderboard.",
    howItWorks:
      "A controlled harness runs identical tasks across model and provider policies, records client-side timing and provider telemetry, and produces a comparison that separates measured difference from noise.",
    imagePath: "/images/blog/glm-routing-benchmark/architecture-telemetry.svg",
    imageAlt: "Routing benchmark architecture diagram showing identical tasks measured across provider policies with telemetry.",
    liveUrl: "/blog/how-i-ran-qwen-locally-inside-codex#cheaper-hosted-models-glm-53-flash-routing",
    lastUpdated: "2026-08-28",
    tech: ["OpenRouter", "benchmarking", "GLM-5.3-Flash", "telemetry", "Node.js"],
    repoVisibility: "PRIVATE",
    inclusionReason: "Measured benchmarking work with a public article.",
    detailLinks: [
      { label: "One door, one account", href: "/blog/how-i-ran-qwen-locally-inside-codex#one-gateway-for-every-token" },
    ],
  },
  {
    slug: "local-llm-lab",
    title: "Local LLM Lab",
    category: "AI & Agent Systems",
    tagline: "A measured field guide to every local model installed on Apple Silicon.",
    summary:
      "Local LLM Lab turns installed local model builds and benchmark evidence into a practical guide: what each build is good at, what it costs to run, and where it beats or loses to the cloud.",
    howItWorks:
      "Python scripts inspect live Hugging Face, Ollama, MLX and Apple model inventories, join them to checked-in benchmark results, and generate a static React guide with exact model revisions kept separate from runtime behaviour.",
    imagePath: "/images/projects/local-llm-lab.png",
    imageAlt: "Local LLM Lab interface showing the installed-model inventory and measured comparisons.",
    liveUrl: "https://local-llm-lab.vercel.app",
    lastUpdated: "2026-08-20",
    githubUrl: "https://github.com/Rajeev-SG/local-llm-lab",
    tech: ["Python", "React", "Vite", "MLX", "Ollama", "Vercel"],
    repoVisibility: "PUBLIC",
    inclusionReason: "Public GitHub repository with a current production guide.",
    detailLinks: [{ label: "Local model write-up", href: "/blog/how-i-ran-qwen-locally-inside-codex" }],
  },
  {
    slug: "open-gtm-index",
    title: "Open GTM Index",
    category: "Martech & Measurement",
    tagline: "A transparent guide to open-source go-to-market software.",
    summary:
      "Open GTM Index ranks open-source alternatives to common sales, marketing, analytics and support tools, with a documented scoring method and public project facts behind each result.",
    howItWorks:
      "A TanStack Start site presents category leaders, sortable rankings, licence details and the score weights used, all backed by public project metadata and a checked-in source workbook.",
    imagePath: "/images/projects/open-gtm-index.png",
    imageAlt: "Open GTM Index interface showing category leaders and ranked open-source tools.",
    lastUpdated: "2026-07-20",
    githubUrl: "https://github.com/Rajeev-SG/open-gtm-index",
    tech: ["TanStack Start", "React 19", "TypeScript", "Nitro", "Vercel"],
    repoVisibility: "PUBLIC",
    inclusionReason: "Public GitHub repository with the research, scoring method and ranking site source.",
    detailLinks: [],
  },
  {
    slug: "model-intelligence-maintainer",
    title: "Model Intelligence Maintainer",
    category: "AI & Agent Systems",
    tagline: "A workbook and guide comparing model quality, price and provider coverage.",
    summary:
      "A maintained workbook and static guide that answer one practical question: which model should actually be used, for what, and at what cost, based on multiple public benchmark sources.",
    howItWorks:
      "A Python pipeline refreshes and normalises OpenRouter, Artificial Analysis, Vals and LiveBench data into deterministic datasets, a workbook and a deployed static guide, keeping provenance and cohort rules visible.",
    imagePath: "/images/projects/model-intelligence-maintainer.png",
    imageAlt: "Model Intelligence Maintainer interface comparing model presets and recommended fits.",
    liveUrl: "https://openrouter-model-workbook-maintaine.vercel.app",
    lastUpdated: "2026-07-10",
    githubUrl: "https://github.com/Rajeev-SG/openrouter-model-workbook-maintainer-v2",
    tech: ["Python", "OpenRouter", "Artificial Analysis", "LiveBench", "Vercel"],
    repoVisibility: "PUBLIC",
    inclusionReason: "Public GitHub repo with a public guide and checked-in provenance.",
    detailLinks: [],
  },
  {
    slug: "creative-observatory",
    title: "Creative Observatory",
    category: "Products & Operational Tools",
    tagline: "A source-aware workbench for reviewing public ad-library evidence.",
    summary:
      "Creative Observatory keeps brand coverage, creative inspection, trust cues and briefing exports in one analyst workflow, so evidence and the next decision stay together rather than collapsing into a generic dashboard.",
    howItWorks:
      "A Next.js application uses a typed research pipeline, Prisma-backed data contracts and Playwright proof flows, separating stored evidence, live refreshes and demo data so users can see what each conclusion rests on.",
    imagePath: "/images/projects/creative-observatory.png",
    imageAlt: "Creative Observatory workbench interface showing brand controls and the evidence review workflow.",
    liveUrl: "https://creative-observatory.vercel.app",
    lastUpdated: "2026-06-15",
    tech: ["Next.js 15", "Prisma", "Recharts", "Playwright", "Vercel"],
    repoVisibility: "PRIVATE",
    inclusionReason: "Public production workbench with a complete visitor-facing interface.",
    detailLinks: [],
  },
  {
    slug: "hackathon-voting-app",
    title: "Hackathon Voting App",
    category: "Products & Operational Tools",
    tagline: "A production-ready single-screen judging app built for a live hackathon room.",
    summary:
      "One public scoreboard, one manager setup surface, one voting modal for judges, and the proof and resilience work needed for a room to trust it on the day, backed by GA4 and BigQuery event-day reporting.",
    howItWorks:
      "Next.js, Clerk, Prisma and Postgres run the app, with XLSX-driven setup, self-vote blocking, one locked score per judge, a manager-only remaining-votes tracker and a shared analytics layer.",
    imagePath: "/images/projects/hackathon-voting-app.png",
    imageAlt: "Hackathon Voting App interface showing the public scoreboard and consent-aware controls.",
    lastUpdated: "2026-05-30",
    githubUrl: "https://github.com/Rajeev-SG/hackathon-voting-prototype",
    tech: ["Next.js 14", "Clerk", "Prisma", "Postgres", "GA4", "Playwright"],
    repoVisibility: "PUBLIC",
    inclusionReason: "Public GitHub repo for the judging app used at a live hackathon event.",
    detailLinks: [
      { label: "Build write-up", href: "/blog/how-we-built-the-hackathon-voting-app" },
      { label: "Event-day analytics", href: "/projects/hackathon-voting-analytics/google-analytics" },
    ],
  },
  {
    slug: "agent-orchestra",
    title: "Agent Orchestra",
    category: "AI & Agent Systems",
    tagline: "A demonstrator for orchestrated multi-agent interaction patterns.",
    summary:
      "A public demonstration of what orchestrated agent interaction looks like when a small set of agents coordinate around a shared task rather than a single prompt loop.",
    howItWorks:
      "A demo deployment walks through the coordination pattern, showing what each agent contributes and what the interaction adds over a single-agent run.",
    imagePath: "/images/projects/agent-orchestra.png",
    imageAlt: "Agent Orchestra demonstrator interface showing orchestrated agent interaction.",
    liveUrl: "https://multi-agent-orchestration-demo.vercel.app",
    lastUpdated: "2026-05-01",
    tech: ["agents", "orchestration", "Next.js", "Vercel"],
    repoVisibility: "PRIVATE",
    inclusionReason: "Public demonstrator kept as a companion to the multi-agent articles.",
    detailLinks: [{ label: "Multi-agent journey", href: "/blog/run-a-team-of-ai-agents-from-your-mac-and-phone#what-survived-contact-with-reality" }],
  },
  {
    slug: "price-of-money",
    title: "The Price of Money",
    category: "Products & Operational Tools",
    tagline:
      "An interactive explainer that walks a Bank Rate decision down six links to a house price, then lets you set your own assumptions for what a UK property is worth.",
    summary:
      "Monetary policy reaches house prices indirectly, through the price of borrowing, and the chain is long enough that most explanations lose people in the middle. This walks it one link at a time and states the value at each step: Bank Rate to the swap rate that actually sets fixed mortgage pricing, to the rate a lender offers, to the monthly payment, to what a household can borrow, to what a home can therefore cost. A second section applies the same arithmetic to a real purchase: stamp duty, cash to complete, payment as a share of take-home pay, and the payment at two points higher. A third builds a forecast from four published private-sector paths and a Monte Carlo range, and a fourth shows where those four forecasters disagree and why.",
    howItWorks:
      "A dependency-free browser build: vanilla JavaScript, canvas charts and CSS custom properties, with no framework and no build step. The forecast is a reduced-form model whose equilibrium price-to-earnings ratio is a function of the annuity factor, so a change in rates moves what a household can pay; two coefficients set the speed of adjustment and the long-run sensitivity, and both are fitted to the four November 2026 forecasts rather than chosen, at 0.83 percentage points of root-mean-square error per year. Every displayed figure carries its source and date, the driver decomposition adds up exactly to the model's output, and anything a published forecast does that the arithmetic cannot explain is shown as unexplained rather than absorbed into another bar.",
    imagePath: "/images/solutions/price-of-money.png",
    imageAlt:
      "The Price of Money explainer showing the six-link chain from Bank Rate to house price, with the values at each link and a plain-English sentence underneath.",
    liveUrl: "/solutions/price-of-money",
    liveLabel: "Open the explainer",
    lastUpdated: "2026-11-25",
    tech: ["Vanilla JS", "Canvas", "Monte Carlo", "Bank of England data", "No build step"],
    repoVisibility: "PRIVATE",
    inclusionReason:
      "A working analytical tool rather than a demonstration: every default is a dated public figure, the calibration is reproducible, the model's limits are stated on the page, and the assumptions a reader changes are the same ones the published forecasters disagree about.",
  },
]

export const earlierPortfolioProjects: PortfolioProject[] = [
  {
    slug: "workflow-garden",
    title: "Workflow Garden",
    category: "Education product",
    tagline: "A public learning site for issue-driven AI development workflows.",
    summary:
      "Workflow Garden turns a fairly opinionated software workflow into something a newcomer can actually browse. It mixes evergreen articles, project pages, concept pages, and a generated activity diary, so the site feels alive rather than frozen in one explanatory moment.",
    howItWorks:
      "The site is built with Next.js and Velite, then fed with generated content from local repo activity. A refresh pipeline creates static JSON and search indices before deploy, which lets Vercel serve the whole thing without runtime access to the local Code workspace.",
    imagePath: "/images/projects/workflow-garden.png",
    imageAlt: "Workflow Garden homepage showing its editorial layout and generated activity panel.",
    liveUrl: "https://workflow-garden.vercel.app",
    lastUpdated: "2026-03-15",
    githubUrl: "https://github.com/Rajeev-SG/workflow-garden",
    tech: ["Next.js", "React 19", "Velite", "Tailwind CSS", "Pagefind", "Vercel"],
    repoVisibility: "PUBLIC",
    inclusionReason: "Public GitHub repo with a public homepage URL.",
  },
  {
    slug: "github-canvas-monitor",
    title: "GitHub Canvas Monitor",
    category: "Developer tool",
    tagline: "A spatial monitoring wall for active GitHub repositories.",
    summary:
      "GitHub Canvas Monitor replaces a linear repository list with a zoomable wall of movable project tiles. Each tile surfaces recent commits, pull requests, issues, activity signals, and README context so a large body of work can be scanned and arranged visually.",
    howItWorks:
      "The React application uses tldraw for the infinite canvas, TanStack Query for refresh and caching, and a TypeScript and Express service for GitHub data. Public repositories load without sign-in, while the canvas layout and selected repositories persist locally in the browser.",
    imagePath: "/images/projects/github-canvas-monitor.png",
    imageAlt: "GitHub Canvas Monitor showing a wall of repository tiles with live activity and attention signals.",
    liveUrl: "https://github-canvas-monitor.vercel.app",
    lastUpdated: "2026-04-10",
    tech: ["React 19", "TypeScript", "tldraw", "TanStack Query", "Express", "Vercel"],
    repoVisibility: "PRIVATE",
    inclusionReason: "Public production developer tool with a live GitHub data service; source remains private.",
  },
  {
    slug: "proof-pack",
    title: "Proof Pack",
    category: "Review tool",
    tagline: "A launch-review app that turns a URL into a concise critique pack.",
    summary:
      "Proof Pack is for that annoying moment right before launch, when a page technically works but still needs someone to say whether the hierarchy is clear, the mobile layout holds up, and the whole thing actually feels ready to ship.",
    howItWorks:
      "A user submits a public URL and the app builds a review pack around clarity, accessibility, mobile risk, and concrete next steps. The product is intentionally lightweight, but the thinking behind it is not.",
    imagePath: "/images/projects/proof-pack.png",
    imageAlt: "Proof Pack landing page with the review form and launch feedback messaging.",
    liveUrl: "https://proof-pack.vercel.app",
    lastUpdated: "2026-04-01",
    githubUrl: "https://github.com/Rajeev-SG/proof-pack",
    tech: ["Next.js", "React 19", "Tailwind CSS", "Vitest", "Vercel"],
    repoVisibility: "PUBLIC",
    inclusionReason: "Public GitHub repo with a public homepage URL.",
  },
  {
    slug: "choice-compass",
    title: "Choice Compass",
    category: "Decision tool",
    tagline: "A weighted decision helper for comparing a small set of options.",
    summary:
      "Choice Compass is a small app with a very specific job: help someone compare a few real options without sliding straight into spreadsheet sprawl. It is deliberately simple, fast, and browser-local.",
    howItWorks:
      "The app lets a user define options, add weighted criteria, score each option, and review the winner with a shareable summary. Everything runs in the browser, with `localStorage` handling persistence, so there is no backend to look after.",
    imagePath: "/images/projects/choice-compass.png",
    imageAlt: "Choice Compass decision app showing criteria weighting and a live recommendation.",
    liveUrl: "https://choice-compass-pi.vercel.app",
    lastUpdated: "2026-04-20",
    githubUrl: "https://github.com/Rajeev-SG/choice-compass",
    tech: ["React", "TypeScript", "Vite", "Vitest", "localStorage", "Vercel"],
    repoVisibility: "PUBLIC",
    inclusionReason: "Public GitHub repo with a public homepage URL.",
  },
  {
    slug: "mark-notes",
    title: "Mark Notes",
    category: "Productivity product",
    tagline: "A calm, local-first notes workspace with web, desktop, and mobile shells.",
    summary:
      "Mark Notes combines a fast note library with a focused writing surface, folders, search, attachments, diagrams, and optional AI writing help. The product is designed to feel closer to a quiet personal archive than a busy team workspace.",
    howItWorks:
      "A shared TypeScript note model supports the React web app, Electron desktop shell, and Expo mobile shell. Notes remain usable locally, with an API-backed sync layer for moving between devices and Markdown-compatible storage for portability.",
    imagePath: "/images/projects/mark-notes.png",
    imageAlt: "Mark Notes interface showing folders, a note list, and a calm long-form editor with task and diagram content.",
    liveUrl: "https://mark-notes-tau.vercel.app",
    lastUpdated: "2026-06-10",
    tech: ["React", "TypeScript", "Electron", "Expo", "Markdown", "Postgres", "Vercel"],
    repoVisibility: "PRIVATE",
    inclusionReason: "Public production application with web, desktop, and mobile implementations; source remains private.",
  },
  {
    slug: "singulyr-pact",
    title: "Singulyr PACT",
    category: "Product prototype",
    tagline: "An end-to-end rental operating-system prototype for Singapore.",
    summary:
      "Singulyr PACT models the rental relationship after a tenant and landlord have matched. Its navigable prototype covers role-based dashboards, property workspaces, payments, compliance tracking, maintenance, onboarding, and messages for landlords, tenants, agents, and service providers.",
    howItWorks:
      "The Next.js prototype uses a shared route model for four user roles, Prisma and Postgres schema work, simulated Singpass and banking steps, and explicit feedback wherever a transaction is not yet persistent. The live product is intentionally presented as a working prototype rather than a finished financial service.",
    imagePath: "/images/projects/singulyr-pact.png",
    imageAlt: "Singulyr PACT landlord dashboard showing rental totals, active tenancies, compliance, and maintenance status.",
    liveUrl: "https://singulyr-pact-lp.vercel.app",
    lastUpdated: "2026-05-01",
    tech: ["Next.js 14", "TypeScript", "Prisma", "Postgres", "NextAuth", "Vercel"],
    repoVisibility: "PRIVATE",
    inclusionReason: "Public, navigable product prototype with a complete critical path; source remains private.",
  },
  {
    slug: "openreview",
    title: "OpenReview Deployment",
    category: "Adapted AI deployment",
    tagline: "A self-hosted pull-request review service configured for model routing.",
    summary:
      "This is my deployed fork of Vercel Labs' OpenReview project. It can respond to pull-request comments, inspect a repository in an isolated workspace, run project checks, and return line-level review suggestions through GitHub.",
    howItWorks:
      "The deployment combines Next.js route handlers, GitHub webhooks, resumable workflows, isolated execution, the AI SDK, and a configurable model provider. The original product comes from Vercel Labs; my public fork and deployment preserve that attribution.",
    imagePath: "/images/projects/openreview.png",
    imageAlt: "OpenReview deployment documentation explaining the pull-request review workflow and setup.",
    liveUrl: "https://openreview-openrouter.vercel.app",
    lastUpdated: "2026-06-01",
    githubUrl: "https://github.com/Rajeev-SG/openreview",
    tech: ["Next.js 16", "AI SDK", "GitHub", "Vercel Workflow", "Vercel Sandbox", "OpenRouter"],
    repoVisibility: "PUBLIC",
    inclusionReason: "Public attributed fork with a live self-hosted deployment.",
  },
  {
    slug: "singulyr",
    title: "Singulyr",
    category: "Property platform",
    tagline: "A Singapore property workflow platform with a production lead and content stack.",
    summary:
      "Singulyr presents a clear product vision for verified identities, structured agreements, maintenance records, and deposit accountability across the rental lifecycle. The public launch site is backed by a real lead-capture, analytics, and publishing system rather than a static landing page.",
    howItWorks:
      "The Astro application combines a responsive public site with server-side lead handling, Neon-backed deduplication, HubSpot contact updates, BigQuery event writes, consent-aware analytics, and a protected content editor that publishes through GitHub and Vercel.",
    imagePath: "/images/projects/singulyr.png",
    imageAlt: "Singulyr launch site showing the Singapore property platform positioning and early-access call to action.",
    liveUrl: "https://singulyr-phase1.vercel.app",
    lastUpdated: "2026-06-20",
    tech: ["Astro", "React 19", "Neon", "HubSpot", "BigQuery", "Vercel"],
    repoVisibility: "PRIVATE",
    inclusionReason: "Public production launch site with a complete visitor journey; source remains private.",
  },
  {
    slug: "rajeevg-com",
    title: "rajeevg.com",
    category: "Personal site",
    tagline: "This portfolio and writing site, built for clear technical storytelling.",
    summary:
      "This site is both a public homepage and a small publishing system. It is where I publish writing, explain projects, and turn technical work into something readable for people who were not in the terminal with me.",
    howItWorks:
      "The site runs on Next.js with Velite as a typed content layer, shadcn/ui components for reusable UI, and MDX for long-form posts. That makes it easy to mix structured React components with essays, diagrams, and code-heavy write-ups.",
    imagePath: "/images/projects/rajeevg-com.png",
    imageAlt: "rajeevg.com showing a long-form article and the site navigation shell.",
    liveUrl: "https://rajeevg.com",
    lastUpdated: "2026-08-29",
    githubUrl: "https://github.com/Rajeev-SG/rajeevg.com",
    tech: ["Next.js", "React 19", "Velite", "MDX", "shadcn/ui", "Tailwind CSS", "Vercel"],
    repoVisibility: "PUBLIC",
    inclusionReason: "Public GitHub repo with a public homepage URL.",
    detailLinks: [{ label: "Site analytics", href: "/projects/site-analytics" }],
  },
]

export const portfolioProjects: PortfolioProject[] = [...currentSolutions, ...earlierPortfolioProjects]

export function getPortfolioProject(slug: string) {
  return portfolioProjects.find((project) => project.slug === slug)
}

const publicProjectOrder = [
  "agent-team",
  "signal-room",
  "gog-marketing",
  "ai-discovery",
  "capability-explorer",
  "agentic-media",
  "price-of-money",
  "web-automation-microbenchmarks",
  "agent-benchmark-matrix",
  "llm-pareto-frontier",
  "hackathon-voting-app",
] as const

export function getPortfolioProjects() {
  return publicProjectOrder
    .map((slug) => getPortfolioProject(slug))
    .filter((project): project is PortfolioProject => Boolean(project))
}
