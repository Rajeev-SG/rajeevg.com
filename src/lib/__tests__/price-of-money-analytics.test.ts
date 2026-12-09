import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// /solutions/price-of-money is a static file in public/, served through the
// beforeFiles rewrite, so it does not inherit the root layout's tags. It carries
// its own copy of the two scripts. These assertions keep that copy honest: the
// one container the site uses, and the consent default ahead of the container.

const html = readFileSync("public/price-of-money.html", "utf8");

describe("the price-of-money page", () => {
  it("loads the site's one GTM container", () => {
    expect(html).toContain("'GTM-K2VRQS47'");
    expect(html.match(/GTM-[A-Z0-9]+/g)?.every((id) => id === "GTM-K2VRQS47")).toBe(true);
  });

  it("records the consent default before the container script", () => {
    const consent = html.indexOf("'consent', 'default'");
    const loader = html.indexOf("/gtm.js?id=");
    expect(consent).toBeGreaterThan(-1);
    expect(loader).toBeGreaterThan(-1);
    expect(consent).toBeLessThan(loader);
  });
});
