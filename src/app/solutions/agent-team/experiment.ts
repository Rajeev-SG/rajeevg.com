export const EXPERIMENT = {
  id: "EXP-025",
  variant: "control",
  surface: "/solutions/agent-team",
  site: "rajeevg.com",
} as const

export const PLANS = ["diy", "managed", "done-for-you"] as const
export type Plan = (typeof PLANS)[number]
