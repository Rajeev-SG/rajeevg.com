/**
 * "Why and how" section for /solutions/llm-pareto-frontier.
 *
 * Folded in from the former blog post /blog/why-i-built-an-llm-pareto-frontier
 * (which now 301s to #why-and-how). Server component, no client JS.
 */
export function WhyAndHow() {
  return (
    <section id="why-and-how" aria-labelledby="why-and-how-heading" className="max-w-3xl scroll-mt-24 space-y-6 border-t pt-10">
      <div className="space-y-2">
        <h2 id="why-and-how-heading" className="text-2xl font-semibold tracking-tight">Why and how I built this</h2>
        <p className="text-sm text-muted-foreground">Originally published 2 September 2026 as a blog post; now part of this page.</p>
      </div>

      <div className="space-y-3 leading-7">
        <h3 className="text-lg font-semibold">Why leaderboards hide the trade-off</h3>
        <p>
          There is always another AI model. Each one arrives with benchmark screenshots, a price that differs by provider, and confident claims that it is either the new default or overrated. Checking it properly means opening{" "}
          <a className="underline underline-offset-4" href="https://artificialanalysis.ai/">Artificial Analysis</a> for quality,{" "}
          <a className="underline underline-offset-4" href="https://openrouter.ai/docs/api/reference/list-available-models">OpenRouter</a> for the real token price, and{" "}
          <a className="underline underline-offset-4" href="https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset">LM Arena</a> for human preference. The names do not match, the update schedules differ, and cheap input can hide expensive output.
        </p>
        <p>
          Sorting one leaderboard from the top answers &ldquo;which model scored highest?&rdquo; My real question is &ldquo;how much more am I paying for that difference, and does it matter?&rdquo; This page puts the evidence in one view and asks: which models look most effective for their price, and which can I stop considering?
        </p>
      </div>

      <div className="space-y-3 leading-7">
        <h3 className="text-lg font-semibold">What a Pareto frontier is, with an example</h3>
        <p>A model is dominated when another model scores at least as high and costs no more, and is strictly better on one of the two. The frontier is what is left.</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left"><th className="py-2 pr-4">Model</th><th className="py-2 pr-4 text-right">Quality</th><th className="py-2 text-right">Cost</th></tr>
            </thead>
            <tbody>
              <tr className="border-b"><td className="py-2 pr-4">Model A</td><td className="py-2 pr-4 text-right">80</td><td className="py-2 text-right">$1</td></tr>
              <tr className="border-b"><td className="py-2 pr-4">Model B</td><td className="py-2 pr-4 text-right">84</td><td className="py-2 text-right">$3</td></tr>
              <tr><td className="py-2 pr-4">Model C</td><td className="py-2 pr-4 text-right">78</td><td className="py-2 text-right">$2</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Model C is easy to remove: A scores higher and costs less. A versus B is a real choice, since A is cheaper and B is better, so both stay on the frontier. Change the quality or cost measure and the frontier changes. A model can be good value for coding but ordinary for general writing.
        </p>
      </div>

      <div className="space-y-3 leading-7">
        <h3 className="text-lg font-semibold">How to read the chart</h3>
        <p>
          Quality runs up the side and cost along the bottom, so the upper left is best. You can switch quality between Artificial Analysis indexes and selected LM Arena results, and cost between cost per task and OpenRouter token prices. For blended token cost you can change the input/output mix to match your work: coding agents send a lot of context and get a short patch back, which is a different shape from long-form writing. Use the plot to find the interesting area, then the table to compare the survivors.
        </p>
      </div>

      <div className="space-y-3 leading-7">
        <h3 className="text-lg font-semibold">How the data gets here</h3>
        <p>
          A wrong join is worse than a missing model, so the pipeline is strict. Artificial Analysis, OpenRouter and LM Arena arrive as separate feeds. Small adapters put each into a consistent shape without pretending the measures mean the same thing. A checked-in alias list records which source IDs are the same model, and anything uncertain goes to an unmatched list instead of being fuzzy-matched. Missing numbers stay missing (never zero), and the freshness strip labels any stale source. A scheduled job refreshes the snapshot twice a day.
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/blog/llm-pareto-frontier/how-it-works.svg"
          alt="Architecture diagram: Artificial Analysis, OpenRouter and LM Arena feeds pass through source adapters, an explicit alias map and canonical model records, then branch into unmatched diagnostics, Pareto calculation and four chart renderers."
          className="w-full rounded-xl border bg-white"
          loading="lazy"
          decoding="async"
        />
        <p className="text-sm text-muted-foreground">
          <a className="underline underline-offset-4" href="/downloads/llm-pareto-frontier-how-it-works.drawio">Download the editable draw.io source</a>. The chart can render with ECharts, Vega-Lite, Observable Plot or Plotly; I built all four to compare their weight on real data, and ECharts is the default.
        </p>
      </div>

      <div className="space-y-3 leading-7">
        <h3 className="text-lg font-semibold">What it cannot tell you</h3>
        <p>
          Public scores do not know your prompts, tools, retry rate or latency needs, and the chart leaves out context limits, regions, privacy and provider reliability. Price per token is not cost per successful job: a cheap model that needs three attempts can cost more than an expensive one that gets it right first time. Use the frontier to remove obviously inefficient options, shortlist a few, then test those on real work.
        </p>
      </div>
    </section>
  );
}
