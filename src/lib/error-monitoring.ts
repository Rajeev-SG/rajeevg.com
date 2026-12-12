// Error reports to GlitchTip (errors.rajeevg.com), a self-hosted,
// Sentry-compatible error tracker. Errors only: no tracing, no replay, no
// personal data. Email addresses and phone numbers are scrubbed from every
// string; the request keeps only method and path; no user or IP is attached.
// Error reporting is not analytics, so it does not wait for analytics consent.
// Reporting is on only in Vercel production and preview builds with
// NEXT_PUBLIC_GLITCHTIP_DSN set.
import type { ErrorEvent } from "@sentry/nextjs"

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi
const PHONE = /(?:\+|\(\d{1,3}\)\s?)?\d(?:[\s().-]?\d){7,}/g

export function scrubText(value: string): string {
  return value.replace(EMAIL, "[email]").replace(PHONE, "[phone]")
}

export function scrubValue<T>(value: T, depth = 0): T {
  if (typeof value === "string") return scrubText(value) as T
  if (depth > 8 || value === null || typeof value !== "object") return value
  if (Array.isArray(value)) return value.map((v) => scrubValue(v, depth + 1)) as T
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) out[k] = scrubValue(v, depth + 1)
  return out as T
}

export function scrubEvent(event: ErrorEvent): ErrorEvent {
  if (event.request) {
    const url = event.request.url?.split("?")[0]
    event.request = { method: event.request.method, url: url ? scrubText(url) : undefined }
  }
  delete event.user
  if (event.message) event.message = scrubText(event.message)
  for (const value of event.exception?.values ?? []) if (value.value) value.value = scrubText(value.value)
  if (event.breadcrumbs) {
    event.breadcrumbs = event.breadcrumbs
      .filter((b) => b.category !== "console" && b.category !== "ui.input")
      .map((b) => ({ ...b, message: b.message ? scrubText(b.message) : b.message, data: b.data ? scrubValue(b.data) : b.data }))
  }
  if (event.extra) event.extra = scrubValue(event.extra)
  return event
}

const environment = process.env.NEXT_PUBLIC_GLITCHTIP_ENV
const dsn = process.env.NEXT_PUBLIC_GLITCHTIP_DSN

export const errorMonitoringOptions = {
  dsn,
  enabled: Boolean(dsn) && (environment === "production" || environment === "preview"),
  environment,
  release: process.env.NEXT_PUBLIC_GLITCHTIP_RELEASE || undefined,
  sendDefaultPii: false,
  tracesSampleRate: 0,
  beforeSend: scrubEvent,
}
