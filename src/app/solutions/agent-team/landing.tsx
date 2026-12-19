'use client'

import { useState, type FormEvent } from 'react'
import { ArrowRight, Check, Copy, Mic, ShieldCheck, Sparkles, Bot, Inbox, Search, Wallet } from 'lucide-react'

import { pushDataLayerEvent } from '@/lib/analytics'
import { EXPERIMENT, type Plan } from './experiment'

const SETUP_LINK = 'https://rajeev-sg.github.io/orca-connect/'
const AGENT_PROMPT = `Set this up for me: ${SETUP_LINK}`

const team = [
  { icon: Inbox, name: 'Assistant', job: 'Triages your inbox, drafts replies and books meetings.' },
  { icon: Wallet, name: 'Ops', job: 'Chases invoices, updates your sheets and runs your weekly checks.' },
  { icon: Search, name: 'Research', job: 'Looks into suppliers, competitors and questions overnight.' },
  { icon: Sparkles, name: 'Marketing', job: 'Drafts posts and newsletters in your voice for you to approve.' },
]

const steps = [
  { n: '01', title: 'Pick your team', body: 'Start from a template (assistant, ops, research, marketing) and tell it about your business in plain words.' },
  { n: '02', title: 'Set it up in one click', body: 'Or paste one link into your AI agent and say "set this up for me". It does the setup and tells you the few clicks only you can make.' },
  { n: '03', title: 'Talk to it', body: 'Open ChatGPT or Claude voice on a walk and say what you need. Your team picks it up, does the work and reports back.' },
]

const plans: { id: Plan; name: string; price: string; cadence: string; blurb: string; points: string[]; featured?: boolean }[] = [
  {
    id: 'diy',
    name: 'Do it yourself',
    price: 'Free',
    cadence: 'open source',
    blurb: 'The guide and connector are free. Your agent sets it up on your own computer.',
    points: ['Works with ChatGPT and Claude', 'Runs on your machine', 'Read-only mode to start'],
  },
  {
    id: 'managed',
    name: 'Managed team',
    price: '£49',
    cadence: 'per month',
    blurb: 'We host your team, keep it running and update it. You just talk to it.',
    points: ['Hosted and always on', 'Four starter agents', 'Approvals on your phone', 'Fixes and updates included'],
    featured: true,
  },
  {
    id: 'done-for-you',
    name: 'Done for you',
    price: '£299',
    cadence: 'setup, then £149/month',
    blurb: 'We map how your business runs and build agents around it, with your tools connected.',
    points: ['Setup call and custom agents', 'Your email, calendar and docs connected', 'Monthly tune-up'],
  },
]

function CopyPrompt() {
  const [copied, setCopied] = useState(false)
  return (
    <div className="rounded-xl border border-white/10 bg-black/60 p-1.5">
      <div className="flex items-center gap-3 rounded-lg bg-white/[.03] px-4 py-3 font-mono text-sm">
        <span className="select-none text-emerald-400">›</span>
        <code className="min-w-0 flex-1 truncate text-zinc-200">{AGENT_PROMPT}</code>
        <button
          type="button"
          data-analytics-event="setup_prompt_copy"
          onClick={() => {
            navigator.clipboard?.writeText(AGENT_PROMPT).catch(() => undefined)
            setCopied(true)
            window.setTimeout(() => setCopied(false), 2000)
          }}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1.5 text-xs text-zinc-300 transition hover:border-emerald-400/60 hover:text-white"
          aria-label="Copy the setup prompt"
        >
          {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </div>
  )
}

function VoiceDemo() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="absolute -inset-8 -z-10 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="rounded-2xl border border-white/10 bg-[#0c0c0c] p-5 shadow-2xl shadow-black/60">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 text-sm text-zinc-300">
            <span className="grid size-8 place-items-center rounded-full bg-emerald-500/15 text-emerald-400"><Mic className="size-4" /></span>
            Voice chat
          </div>
          <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-emerald-400">
            <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" /> live
          </span>
        </div>
        <div className="space-y-3 pt-4 text-sm">
          <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-white/[.06] px-4 py-2.5 text-zinc-200">
            Ask ops to chase the two unpaid invoices, and get marketing to draft this week&apos;s newsletter.
          </p>
          <p className="max-w-[85%] rounded-2xl rounded-bl-sm border border-white/10 px-4 py-2.5 text-zinc-300">
            Done. I&apos;ve sent both to your team. I&apos;ll tell you when they need you.
          </p>
          <div className="space-y-2 pt-2 font-mono text-xs">
            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-zinc-400">
              <Bot className="size-3.5 text-emerald-400" /> <span className="text-zinc-200">Ops</span> drafted 2 reminders <span className="ml-auto text-amber-300">waiting for your OK</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-zinc-400">
              <Bot className="size-3.5 text-emerald-400" /> <span className="text-zinc-200">Marketing</span> newsletter draft <span className="ml-auto text-emerald-400">ready</span>
            </div>
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-zinc-500">Illustration of the flow, not a live account.</p>
    </div>
  )
}

function Waitlist() {
  const [plan, setPlan] = useState<Plan>('managed')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [error, setError] = useState('')

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setState('sending')
    setError('')
    try {
      const response = await fetch('/api/solutions/agent-team/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.get('email'),
          plan,
          use_case: form.get('use_case'),
          company_url: form.get('company_url'),
        }),
      })
      const result = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string }
      if (!response.ok || !result.ok) throw new Error(result.error || 'Something went wrong. Please try again.')
      pushDataLayerEvent('generate_lead', {
        lead_type: 'waitlist',
        experiment_id: EXPERIMENT.id,
        experiment_variant: EXPERIMENT.variant,
        site: EXPERIMENT.site,
        plan,
      })
      setState('done')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setState('error')
    }
  }

  if (state === 'done') {
    return (
      <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/5 p-8 text-center">
        <Check className="mx-auto size-8 text-emerald-400" />
        <p className="mt-3 text-lg font-semibold text-white">You&apos;re on the list.</p>
        <p className="mt-1 text-zinc-400">I&apos;ll email you when the first teams open. Nothing has been charged.</p>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-2xl border border-white/10 bg-[#0c0c0c] p-6 sm:p-8">
      <fieldset>
        <legend className="text-sm font-medium text-zinc-300">Which would you want?</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {plans.map((p) => (
            <label
              key={p.id}
              className={`cursor-pointer rounded-lg border px-3 py-2.5 text-sm transition ${plan === p.id ? 'border-emerald-400/70 bg-emerald-500/10 text-white' : 'border-white/10 text-zinc-400 hover:border-white/25'}`}
            >
              <input type="radio" name="plan" value={p.id} checked={plan === p.id} onChange={() => setPlan(p.id)} className="sr-only" />
              <span className="block font-medium">{p.name}</span>
              <span className="font-mono text-xs">{p.price}{p.id === 'done-for-you' ? ' + £149/mo' : p.id === 'managed' ? '/mo' : ''}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="waitlist-email" className="text-sm font-medium text-zinc-300">Email</label>
        <input id="waitlist-email" name="email" type="email" required autoComplete="email" placeholder="you@business.com"
          className="mt-2 w-full rounded-lg border border-white/10 bg-black/60 px-4 py-3 text-white placeholder:text-zinc-600 focus:border-emerald-400/70 focus:outline-none" />
      </div>
      <div>
        <label htmlFor="waitlist-use" className="text-sm font-medium text-zinc-300">What would you hand to your team first? <span className="text-zinc-500">(optional)</span></label>
        <textarea id="waitlist-use" name="use_case" rows={2} maxLength={500} placeholder="e.g. chasing invoices, answering customer emails"
          className="mt-2 w-full rounded-lg border border-white/10 bg-black/60 px-4 py-3 text-white placeholder:text-zinc-600 focus:border-emerald-400/70 focus:outline-none" />
      </div>
      <input type="text" name="company_url" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <button type="submit" disabled={state === 'sending'}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-400 px-5 py-3 font-semibold text-black transition hover:bg-emerald-300 disabled:opacity-60">
        {state === 'sending' ? 'Joining…' : 'Join the waitlist'} <ArrowRight className="size-4" />
      </button>
      {state === 'error' ? <p role="alert" className="text-sm text-rose-400">{error}</p> : null}
      <p className="text-xs text-zinc-500">Founding prices. Nothing is charged now. I&apos;ll only email you about this.</p>
    </form>
  )
}

export default function AgentTeamLanding() {
  return (
    <div className="relative overflow-hidden bg-[#070707] text-zinc-300 sm:-mx-6 [font-family:var(--font-geist-sans),Arial,sans-serif]" data-analytics-section="agent_team_landing">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[600px] bg-[linear-gradient(rgba(255,255,255,.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.035)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />

      <section className="relative mx-auto grid max-w-6xl items-center gap-14 px-6 pb-20 pt-16 lg:grid-cols-[1.1fr_.9fr] lg:pt-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.03] px-3 py-1 font-mono text-xs text-zinc-400">
            <span className="size-1.5 rounded-full bg-emerald-400" /> Agent Team · early access
          </p>
          <h1 className="mt-6 text-4xl font-semibold leading-[1.05] tracking-[-.035em] text-white sm:text-6xl">
            Talk to your AI team from the voice chat you already use.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-400">
            A team of AI agents set up for your business: an assistant, ops, research and marketing. You speak to ChatGPT or Claude voice, and they do the work and check with you before anything goes out.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#waitlist" className="inline-flex items-center gap-2 rounded-lg bg-emerald-400 px-5 py-3 font-semibold text-black transition hover:bg-emerald-300">
              Join the waitlist <ArrowRight className="size-4" />
            </a>
            <a href={SETUP_LINK} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-3 font-medium text-white transition hover:border-white/40">
              Set it up yourself, free
            </a>
          </div>
        </div>
        <VoiceDemo />
      </section>

      <section className="relative border-y border-white/10 bg-white/[.015]">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">One link</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">Hand this to your AI agent. It sets itself up.</h2>
          <p className="mt-3 max-w-2xl text-zinc-400">Paste it into Claude, ChatGPT or Codex. The agent installs everything it can and tells you, in plain words, the two or three clicks only you can make.</p>
          <div className="mt-6 max-w-2xl"><CopyPrompt /></div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">How it works</h2>
        <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-3">
          {steps.map((s) => (
            <article key={s.n} className="bg-[#0a0a0a] p-7">
              <span className="font-mono text-sm text-emerald-400">{s.n}</span>
              <h3 className="mt-4 text-lg font-semibold text-white">{s.title}</h3>
              <p className="mt-2 leading-7 text-zinc-400">{s.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Your starter team</h2>
        <p className="mt-3 max-w-2xl text-zinc-400">Four agents that cover most of a small business&apos;s busywork. Rename them, retrain them or add your own.</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {team.map(({ icon: Icon, name, job }) => (
            <article key={name} className="rounded-xl border border-white/10 bg-[#0c0c0c] p-6 transition hover:border-emerald-400/40">
              <Icon className="size-6 text-emerald-400" />
              <h3 className="mt-4 font-semibold text-white">{name}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-400">{job}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-white/10 bg-white/[.015]">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-[auto_1fr] md:items-center">
          <ShieldCheck className="size-12 text-emerald-400" />
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-white">Nothing sends, spends or deletes without your yes.</h2>
            <p className="mt-2 max-w-3xl text-zinc-400">Your team starts read-only. Anything that leaves your business (an email, a payment, a post) waits for a one-tap approval on your phone, and every action is logged so you can see who did what.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Pricing</h2>
        <p className="mt-3 text-zinc-400">Founding prices for the first teams. Join the waitlist to hold yours; nothing is charged now.</p>
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {plans.map((p) => (
            <article key={p.id} className={`flex flex-col rounded-2xl border p-7 ${p.featured ? 'border-emerald-400/60 bg-emerald-500/[.04]' : 'border-white/10 bg-[#0c0c0c]'}`}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-white">{p.name}</h3>
                {p.featured ? <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">recommended</span> : null}
              </div>
              <p className="mt-4"><span className="text-4xl font-semibold tracking-tight text-white">{p.price}</span> <span className="text-sm text-zinc-500">{p.cadence}</span></p>
              <p className="mt-3 text-sm leading-6 text-zinc-400">{p.blurb}</p>
              <ul className="mt-5 flex-1 space-y-2 text-sm">
                {p.points.map((pt) => <li key={pt} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-emerald-400" />{pt}</li>)}
              </ul>
              <a href={p.id === 'diy' ? SETUP_LINK : '#waitlist'} data-analytics-event="plan_select" data-analytics-label={p.id}
                className={`mt-7 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${p.featured ? 'bg-emerald-400 text-black hover:bg-emerald-300' : 'border border-white/15 text-white hover:border-white/40'}`}>
                {p.id === 'diy' ? 'Read the guide' : 'Join the waitlist'} <ArrowRight className="size-4" />
              </a>
            </article>
          ))}
        </div>
      </section>

      <section id="waitlist" className="mx-auto max-w-2xl scroll-mt-24 px-6 pb-24">
        <h2 className="text-3xl font-semibold tracking-tight text-white">Get your team</h2>
        <p className="mt-3 text-zinc-400">I&apos;m opening a small number of managed teams first. Tell me which you want and I&apos;ll be in touch.</p>
        <div className="mt-8"><Waitlist /></div>
        <p className="mt-8 text-xs leading-5 text-zinc-600">Independent project. Not made or endorsed by OpenAI, Anthropic or Orca. ChatGPT and Claude are trademarks of their owners.</p>
      </section>
    </div>
  )
}
