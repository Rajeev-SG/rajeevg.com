// Lazily loaded by src/instrumentation-client.ts. Named imports (not a namespace) so the
// SDK tree-shakes to the browser error-capture path only.
import { captureException, init } from "@sentry/nextjs"

import { errorMonitoringOptions } from "@/lib/error-monitoring"

export function startErrorReporting(queued: unknown[]) {
  init({
    ...errorMonitoringOptions,
    integrations: (defaults) => defaults.filter((i) => !["BrowserTracing", "Replay", "BrowserSession"].includes(i.name)),
    allowUrls: [/^https:\/\/(www\.)?rajeevg\.com\//, /^https:\/\/[a-z0-9-]+\.vercel\.app\//],
    denyUrls: [/^chrome-extension:\/\//, /^moz-extension:\/\//, /^safari-(web-)?extension:\/\//],
    ignoreErrors: [
      "ResizeObserver loop limit exceeded",
      "ResizeObserver loop completed with undelivered notifications",
      "Non-Error promise rejection captured",
      /^Script error\.?$/,
    ],
    beforeBreadcrumb: (b) => (b.category === "console" || b.category === "ui.input" ? null : b),
  })
  for (const err of queued.splice(0)) captureException(err)
}
