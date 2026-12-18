import type { Metadata } from "next";
import { ParetoDashboard } from "@/components/pareto/dashboard";
import { WhyAndHow } from "@/components/pareto/why-and-how";
import { getParetoSnapshot } from "@/lib/pareto/aggregate";
import { aaFallback, countAaQuality } from "@/lib/pareto/aa-fallback";
import type { ParetoSnapshot } from "@/lib/pareto/types";
import { computeAnswers, VALUE_QUALITY_FLOOR, type AnswerPick } from "@/lib/pareto/answers";
import { site } from "@/lib/site";

export const revalidate = 86400;

const TITLE = "LLM Pareto Frontier: best AI model for the price (live)";
const DESCRIPTION =
  "Live LLM Pareto frontier: which AI models give the most quality for the price. Best overall, best value, best open and best coding model, from Artificial Analysis, OpenRouter and LM Arena.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/solutions/llm-pareto-frontier" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${site.siteUrl}/solutions/llm-pareto-frontier`,
    type: "website",
  },
};

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Model names come from third-party feeds: stop them closing the script tag. */
function safeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}

function money(n: number | null): string {
  if (n === null) return "";
  return n >= 10 ? `$${n.toFixed(0)}` : `$${n.toFixed(2)}`;
}

function pickLine(p: AnswerPick | null): string {
  if (!p) return "Not enough data right now.";
  const cost = p.costPerTaskUsd !== null ? `, about ${money(p.costPerTaskUsd)} per task` : "";
  return `${p.organisation} · ${p.scoreLabel} ${p.score.toFixed(p.score >= 500 ? 0 : 1)}${cost}`;
}

export default async function ParetoFrontierPage() {
  const { snapshot, errors } = await getParetoSnapshot();

  // Non-empty render guarantee: if the live snapshot has no AA-scored models,
  // render the bundled last-known-good AA snapshot instead of an empty dashboard.
  const liveAaQuality = countAaQuality(snapshot.models);
  const aaFallbackSnapshot: ParetoSnapshot = { generatedAt: aaFallback.generatedAt, freshness: aaFallback.freshness, models: aaFallback.models, unmatched: [] };
  const effectiveSnapshot: ParetoSnapshot = liveAaQuality > 0 ? snapshot : aaFallbackSnapshot;
  const aaDegraded = liveAaQuality === 0;
  const answers = computeAnswers(effectiveSnapshot.models);
  const updatedIso = effectiveSnapshot.freshness.aaFetchedAt ?? effectiveSnapshot.generatedAt;
  const updatedLabel = dateFmt.format(new Date(updatedIso));
  const valuePick = answers.bestValue;

  const faq = [
    {
      q: "What is an LLM Pareto frontier?",
      a: "An LLM Pareto frontier is the set of AI models that no other model beats on both quality and price at the same time. If one model scores higher and costs less than another, the second is dominated and can be dropped from a shortlist. What remains are the real trade-offs: cheaper but weaker, or stronger but pricier.",
    },
    {
      q: "Which AI model is best value?",
      a: valuePick
        ? `As of ${updatedLabel}, ${valuePick.name} is the best value on this page: it is the cheapest model that still scores within ${Math.round((1 - VALUE_QUALITY_FLOOR) * 100)}% of the top Artificial Analysis Intelligence Index${valuePick.costPerTaskUsd !== null ? `, at about ${money(valuePick.costPerTaskUsd)} per task` : ""}. The answer changes as prices and releases change, so check the live chart above.`
        : "The best-value model is the cheapest one that still scores close to the top of the Artificial Analysis Intelligence Index. The live chart above shows the current answer.",
    },
  ];
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const pageJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: TITLE,
    url: `${site.siteUrl}/solutions/llm-pareto-frontier`,
    dateModified: new Date(updatedIso).toISOString(),
    author: { "@type": "Person", name: "Rajeev Gill" },
  };
  // Artificial Analysis v5 ships no coding score (its coding and agentic indexes are
  // null, and its "engineering" index is a professional-domain score, not software
  // coding). The coding pick therefore comes from LM Arena WebDev human-preference
  // ratings, and the card says so. Only if that feed is empty do we fall back.
  const codingSource = answers.bestCoding?.scoreLabel ?? null;
  const codingCard: { label: string; blurb: string; pick: AnswerPick | null } = answers.bestCoding
    ? {
        label: "Best for coding",
        blurb: codingSource?.startsWith("Arena WebDev")
          ? "Source: LM Arena WebDev leaderboard, human votes on web-app building tasks. Artificial Analysis publishes no coding score."
          : `Source: ${codingSource ?? "coding benchmark"}. Artificial Analysis publishes no coding score.`,
        pick: answers.bestCoding,
      }
    : { label: "Best for coding", blurb: "No coding score is available right now, so this is the best general model, the safest default for code.", pick: answers.bestOverall };
  const picks: { label: string; blurb: string; pick: AnswerPick | null }[] = [
    { label: "Best overall", blurb: "Highest general quality score.", pick: answers.bestOverall },
    { label: "Best value", blurb: `Cheapest within ${Math.round((1 - VALUE_QUALITY_FLOOR) * 100)}% of the top score.`, pick: answers.bestValue },
    { label: "Best open model", blurb: "Best open-weight model you can self-host.", pick: answers.bestOpen },
    codingCard,
  ];
  return (
    <section className="space-y-8" data-analytics-section="pareto_frontier" data-analytics-item-type="tool">
      <header className="max-w-3xl space-y-3">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">Solutions · Analytics</p>
        <h1 className="text-4xl font-semibold tracking-tight">LLM Pareto Frontier: the best AI model for the price</h1>
        <p className="text-sm text-muted-foreground">
          <time dateTime={updatedIso}>Updated {updatedLabel}</time> · refreshed twice a day from live data
        </p>
        <p className="text-lg leading-8 text-muted-foreground">
          Deterministic quality-vs-cost frontier for major LLMs, built from official structured data:
          Artificial Analysis v2, OpenRouter, and LM Arena&apos;s published Hugging Face dataset. No scraping, no fuzzy matching.
        </p>
        {aaDegraded ? (
          <p className="rounded-lg border border-blue-500/40 bg-blue-500/5 px-3 py-2 text-sm text-blue-700 dark:text-blue-400">
            Live Artificial Analysis data temporarily unavailable; showing bundled last-known-good AA snapshot
            captured {new Date(aaFallback.provenance.fetchedAt).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
            . {errors.length > 0 ? `${errors.join(" · ")}` : null}
          </p>
        ) : null}
        {errors.length > 0 && !aaDegraded ? (
          <p className="rounded-lg border border-amber-500/40 bg-amber-500/5 px-3 py-2 text-sm text-amber-700 dark:text-amber-400">
            One or more sources degraded; showing last-known data. {errors.join(" · ")}
          </p>
        ) : null}
      </header>

      <div aria-labelledby="short-answer" className="space-y-3">
        <h2 id="short-answer" className="text-xl font-semibold tracking-tight">Short answer</h2>
        <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {picks.map(({ label, blurb, pick }) => (
            <div key={label} className="rounded-xl border bg-card p-4">
              <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-lg font-semibold">{pick ? pick.name : "Not enough data"}</dd>
              <dd className="mt-1 text-sm text-muted-foreground">{pick ? pickLine(pick) : "Not enough scored data right now. Switch the chart to Coding mode."}</dd>
              <dd className="mt-1 text-xs text-muted-foreground">{blurb}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs text-muted-foreground">
          Picks use Artificial Analysis and LM Arena scores and recompute from the same data as the chart. Open-weight means the weights can be downloaded. Scores are public benchmarks, so test on your own work before you commit.
        </p>
      </div>

      <ParetoDashboard snapshot={effectiveSnapshot} />

      <section id="faq" aria-labelledby="faq-heading" className="max-w-3xl space-y-4">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(pageJsonLd) }} />
        <h2 id="faq-heading" className="text-2xl font-semibold tracking-tight">Questions</h2>
        {faq.map((f) => (
          <div key={f.q} className="space-y-1">
            <h3 className="text-lg font-semibold">{f.q}</h3>
            <p className="leading-7 text-muted-foreground">{f.a}</p>
          </div>
        ))}
      </section>

      <WhyAndHow />
    </section>
  );
}
