import { ClerkProvider } from "@clerk/nextjs"

import { isClerkConfigured } from "@/lib/content-ops/auth"

// ClerkProvider is scoped to the sign-in gate; public pages ship no Clerk JS.
export default function DashboardAccessLayout({ children }: { children: React.ReactNode }) {
  return isClerkConfigured() ? <ClerkProvider>{children}</ClerkProvider> : <>{children}</>
}
