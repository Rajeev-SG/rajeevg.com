import type { Metadata } from "next"
import Script from "next/script"
import AgentTeamLanding from "./landing"
import { EXPERIMENT } from "./experiment"

export const metadata: Metadata = {
  title: "Agent Team | Talk to your AI team from the voice chat you already use",
  description:
    "A team of AI agents set up for your business, which you run by talking to ChatGPT or Claude voice. Set it up yourself for free, or join the waitlist for a managed team.",
  alternates: { canonical: "/solutions/agent-team" },
}

const experimentView = `window.dataLayer=window.dataLayer||[];window.dataLayer.push(${JSON.stringify({
  event: "experiment_view",
  experiment_id: EXPERIMENT.id,
  experiment_variant: EXPERIMENT.variant,
  experiment_surface: EXPERIMENT.surface,
  site: EXPERIMENT.site,
})});`

export default function AgentTeamPage() {
  return (
    <>
      <Script id="exp-025-view" strategy="afterInteractive">{experimentView}</Script>
      <AgentTeamLanding />
    </>
  )
}
