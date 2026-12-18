import { execSync } from "node:child_process";
import { createHash } from "node:crypto";
import type { NextConfig } from "next";

import { legacyRedirects } from "./src/lib/legacy-redirects";

// Start Velite alongside Next.js in dev only (build runs via npm script)
const isDev = process.argv.includes("dev")
if (!process.env.VELITE_STARTED && isDev) {
  process.env.VELITE_STARTED = "1"
  import("velite")
    .then((m) => m.build({ watch: true, clean: false }))
    .catch((err) => console.error("Velite build failed:", err))
}

// Error-report release: the git SHA. CLI deploys upload no .git, so pass it:
//   vercel deploy --prod --build-env GLITCHTIP_RELEASE=$(git rev-parse --short=12 HEAD)
function gitSha() {
  if (process.env.GLITCHTIP_RELEASE) return process.env.GLITCHTIP_RELEASE
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 12)
  try {
    return execSync("git rev-parse --short=12 HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim()
  } catch {
    return ""
  }
}

const nextConfig: NextConfig = {
  // Inline the (small) critical CSS in the HTML so first paint does not wait on a
  // render-blocking stylesheet request that shares bandwidth with JS and fonts.
  experimental: { inlineCss: true },
  // Which build is live, captured at build time. The deploy-time proof for the
  // /interfaces route has to show that the production alias is serving the
  // commit that was just pushed, and the runtime environment does not carry
  // the commit. Vercel sets VERCEL_GIT_COMMIT_SHA to the commit that was
  // pushed, so sha256 of that value is the build's identity: a deploy-time
  // check that derives the same hash from the pushed commit proves the alias
  // serves that commit. The hash is a fingerprint, not a secret.
  env: {
    SITE_BUILD_HASH: process.env.VERCEL_GIT_COMMIT_SHA
      ? createHash("sha256").update(process.env.VERCEL_GIT_COMMIT_SHA).digest("hex").slice(0, 16)
      : "local",
    // Error reporting (src/lib/error-monitoring.ts): on in Vercel production
    // and preview builds only; the DSN comes from NEXT_PUBLIC_GLITCHTIP_DSN.
    NEXT_PUBLIC_GLITCHTIP_ENV: process.env.VERCEL_ENV ?? "development",
    NEXT_PUBLIC_GLITCHTIP_RELEASE: gitSha(),
  },
  // mermaid-isomorphic must stay a real Node require: bundling it breaks
  // `path.resolve` ({} shim) during page-data collection.
  serverExternalPackages: ["mermaid-isomorphic", "rehype-mermaid"],
  async rewrites() {
    // The AI discovery observation plane is its own deployment (repo:
    // Rajeev-SG/ai-discovery-intelligence, web/ root, built with
    // BASE_PATH=/solutions/ai-discovery). Proxied here so the product lives on
    // the main domain while the two codebases deploy independently. Override
    // the target with AI_DISCOVERY_ORIGIN for local development.
    const aiDiscoveryOrigin =
      process.env.AI_DISCOVERY_ORIGIN ??
      "https://ai-discovery-observation-plane-rajeevgills-projects.vercel.app"

    // The Visual AI Lab is deployed as its own Vercel project and served under
    // this site's /interfaces route, so the lab keeps its own origin and assets.
    //
    // The exact "/interfaces" rule exists because ":path*" does not match the
    // bare prefix in every Next version, and the trailing-slash form is the one
    // the sitemap and the nav link point at.
    //
    // Trust model: this proxy puts the lab's JavaScript on rajeevg.com's
    // origin. The lab is a project owned by the same account, and it is served
    // under this site's path with no cookies of its own, but its scripts run
    // same-origin with this site's session. See docs/interfaces-lab.md for the
    // blast radius and the guardrails.
    return {
      // beforeFiles: the whole subtree belongs to the origin app; this must win
      // over the host's own /solutions/[slug] route before filesystem matching.
      beforeFiles: [
        {
          source: "/solutions/ai-discovery",
          destination: `${aiDiscoveryOrigin}/solutions/ai-discovery`,
        },
        {
          source: "/solutions/ai-discovery/:path*",
          destination: `${aiDiscoveryOrigin}/solutions/ai-discovery/:path*`,
        },
        // The Price of Money is a single-file, dependency-free explainer in
        // public/. It is served at its canonical solutions URL, and the
        // beforeFiles rule is what keeps the host's own /solutions/[slug]
        // route from shadowing it: the slug is deliberately not generated
        // (see generateStaticParams), so without this the path would 404.
        {
          source: "/solutions/price-of-money",
          destination: "/price-of-money.html",
        },
      ],
      // afterFiles: the lab is a separate application with no routes of its own
      // on this site, so it is proxied once the filesystem has been checked.
      afterFiles: [
        { source: "/interfaces", destination: "https://visual-ai-lab.vercel.app/" },
        { source: "/interfaces/:path*", destination: "https://visual-ai-lab.vercel.app/:path*" },
      ],
    }
  },
  async redirects() {
    // Paid Media Decoded lives canonically at https://paidmediadecoded.com/.
    // Permanently redirect the legacy /solutions/decoded mirror so search
    // engines and bookmarks consolidate on the canonical domain.
    return [
      {
        source: "/solutions/decoded",
        destination: "https://paidmediadecoded.com/",
        statusCode: 301,
      },
      {
        source: "/solutions/decoded/:path*",
        destination: "https://paidmediadecoded.com/:path*",
        statusCode: 301,
      },
      // Merged pages: see src/lib/legacy-redirects.ts. Nothing is deleted without a 301.
      ...legacyRedirects,
    ];
  },
  // Keep the error-reporting SDK small: drop its tracing and debug code.
  webpack(config, { webpack }) {
    config.plugins.push(new webpack.DefinePlugin({ __SENTRY_DEBUG__: false, __SENTRY_TRACING__: false }))
    return config
  },
  outputFileTracingIncludes: {
    "/markdown-content": ["./content/posts/**/*.{md,mdx}"],
  },
};

export default nextConfig;
