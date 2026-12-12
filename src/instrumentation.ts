// Server error reporting (src/lib/error-monitoring.ts). Errors only: Next
// passes every server and edge request error to onRequestError.
import * as Sentry from "@sentry/nextjs"
import { errorMonitoringOptions } from "@/lib/error-monitoring"

export function register() {
  Sentry.init({ ...errorMonitoringOptions, skipOpenTelemetrySetup: true })
}

export const onRequestError = Sentry.captureRequestError
