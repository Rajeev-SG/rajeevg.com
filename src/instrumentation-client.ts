// Browser error reporting (src/lib/error-monitoring.ts). Errors only.
import * as Sentry from "@sentry/nextjs"
import { errorMonitoringOptions } from "@/lib/error-monitoring"

Sentry.init({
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
