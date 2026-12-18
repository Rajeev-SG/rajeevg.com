// Browser error reporting (src/lib/error-monitoring.ts). Errors only.
//
// The SDK is ~70 KB gzip, so it is loaded after the page has loaded and gone idle
// instead of blocking hydration. Errors that happen before it is ready are queued by
// two tiny listeners and replayed once it initialises.
const queued: unknown[] = []
const onError = (e: ErrorEvent) => queued.length < 20 && queued.push(e.error ?? e.message)
const onRejection = (e: PromiseRejectionEvent) => queued.length < 20 && queued.push(e.reason)
window.addEventListener("error", onError)
window.addEventListener("unhandledrejection", onRejection)

async function initErrorReporting() {
  const [Sentry, { errorMonitoringOptions }] = await Promise.all([
    import("@sentry/nextjs"),
    import("@/lib/error-monitoring"),
  ])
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
  window.removeEventListener("error", onError)
  window.removeEventListener("unhandledrejection", onRejection)
  for (const err of queued.splice(0)) Sentry.captureException(err)
}

function start() {
  if ("requestIdleCallback" in window) window.requestIdleCallback(() => void initErrorReporting(), { timeout: 3000 })
  else setTimeout(() => void initErrorReporting(), 1500)
}
if (document.readyState === "complete") start()
else window.addEventListener("load", start, { once: true })
