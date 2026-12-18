import { ClerkProvider } from "@clerk/nextjs"
import { redirect } from "next/navigation"

import { getDashboardAccess, isClerkConfigured } from "@/lib/content-ops/auth"

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const access = await getDashboardAccess()

  if (access.status === "signed_out") {
    redirect("/dashboard-access")
  }

  if (access.status === "forbidden") {
    redirect("/dashboard-access-denied")
  }

  if (access.status === "auth_unavailable") {
    redirect("/dashboard-access-denied?reason=auth")
  }

  // ClerkProvider is scoped to the private dashboard; public pages ship no Clerk JS.
  return isClerkConfigured() ? <ClerkProvider>{children}</ClerkProvider> : <>{children}</>
}
