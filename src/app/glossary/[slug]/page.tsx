import { permanentRedirect } from "next/navigation"

const articleByLegacySlug: Record<string, string> = {
  "agentic-engineering": "/blog/ai-agents-for-agencies-and-businesses-what-to-automate#start-with-one-working-use-case",
  "measurement-system-of-record": "/blog/marketing-measurement-ga4-consent-and-tagging#why-measurement-is-harder-than-it-looks",
  "first-party-analytics-delivery": "/blog/marketing-measurement-ga4-consent-and-tagging#a-consented-first-party-analytics-stack",
}

export default async function GlossaryDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  permanentRedirect(articleByLegacySlug[slug] ?? "/blog")
}
