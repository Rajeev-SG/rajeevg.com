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
  const { startErrorReporting } = await import("@/lib/error-reporting-client")
  window.removeEventListener("error", onError)
  window.removeEventListener("unhandledrejection", onRejection)
  startErrorReporting(queued)
}
function start() {
  if ("requestIdleCallback" in window) window.requestIdleCallback(() => void initErrorReporting(), { timeout: 3000 })
  else setTimeout(() => void initErrorReporting(), 1500)
}
if (document.readyState === "complete") start()
else window.addEventListener("load", start, { once: true })
