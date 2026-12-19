import { put } from "@vercel/blob"
import { NextResponse } from "next/server"

import { PLANS, type Plan } from "@/app/solutions/agent-team/experiment"

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/

export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 })
  }

  // Honeypot: bots fill every field.
  if (typeof body.company_url === "string" && body.company_url.length > 0) {
    return NextResponse.json({ ok: true })
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
  const plan = typeof body.plan === "string" && (PLANS as readonly string[]).includes(body.plan) ? (body.plan as Plan) : null
  const useCase = typeof body.use_case === "string" ? body.use_case.trim().slice(0, 500) : ""

  if (!EMAIL.test(email) || !plan) {
    return NextResponse.json({ ok: false, error: "Add a valid email and pick a plan." }, { status: 400 })
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ ok: false, error: "Signups are not open on this deployment." }, { status: 503 })
  }

  const record = { email, plan, use_case: useCase, created_at: new Date().toISOString() }
  try {
    await put(`agent-team-waitlist/${Date.now()}-${plan}.json`, JSON.stringify(record), {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: true,
    })
  } catch (error) {
    console.error("agent-team waitlist write failed", error instanceof Error ? error.message : "unknown")
    return NextResponse.json({ ok: false, error: "Could not save your signup. Please try again." }, { status: 500 })
  }

  return NextResponse.json({ ok: true, plan })
}
