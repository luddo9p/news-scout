import { describe, it, expect, vi, beforeEach } from "vitest";
import { PERF_WEB_CONFIG } from "../../src/agents/perf-web.js";
import { ETF_DIVIDENDES_CONFIG } from "../../src/agents/etf-dividendes.js";
import { IMMO_TAUX_CONFIG } from "../../src/agents/immo-taux.js";
import { US_TECH_STOCKS_CONFIG } from "../../src/agents/us-tech-stocks.js";
import { SMALL_MID_PEA_CONFIG } from "../../src/agents/small-mid-pea.js";
import { COMMODITIES_FX_CONFIG } from "../../src/agents/commodities-fx.js";

describe("new perf-web and daily finance agents", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  const cases = [
    {
      config: PERF_WEB_CONFIG,
      name: "perf-web",
      expectedUrlPart: "web.dev/static/blog/feed.xml",
      expectedSections: ["Performances & Navigateurs", "CSS, UX & Bonnes Pratiques"],
    },
    {
      config: ETF_DIVIDENDES_CONFIG,
      name: "etf-dividendes",
      expectedUrlPart: "CW8.PA",
      expectedSections: ["ETF PEA & Dividendes", "Fiscalité & Épargne Bourse"],
    },
    {
      config: IMMO_TAUX_CONFIG,
      name: "immo-taux",
      expectedUrlPart: "credit",
      expectedSections: ["Taux, Crédit & SCPI", "Marché Immobilier & Patrimoine"],
    },
    {
      config: US_TECH_STOCKS_CONFIG,
      name: "us-tech-stocks",
      expectedUrlPart: "NVDA",
      expectedSections: ["Big Tech & Semi-conducteurs", "Nasdaq & Tendances US"],
    },
    {
      config: SMALL_MID_PEA_CONFIG,
      name: "small-mid-pea",
      expectedUrlPart: "PEA-PME",
      expectedSections: ["Small & Mid Caps PEA", "OPA, Contrats & Objectifs"],
    },
    {
      config: COMMODITIES_FX_CONFIG,
      name: "commodities-fx",
      expectedUrlPart: "GC=F",
      expectedSections: ["Or, Pétrole & Devises", "Taux Souverains & Macro"],
    },
  ];

  for (const { config, name, expectedUrlPart, expectedSections } of cases) {
    it(`should configure ${name} with allowEmpty, two sources, expected URL, and JSON sections`, async () => {
      expect(config.name).toBe(name);
      expect(config.allowEmpty).toBe(true);
      expect(config.sources).toHaveLength(2);
      for (const section of expectedSections) {
        expect(config.systemPrompt).toContain(section);
      }
      expect(config.systemPrompt).toContain("JSON");

      const fetchSpy = vi
        .spyOn(globalThis, "fetch")
        .mockImplementation(() =>
          Promise.resolve(
            new Response("<rss><channel></channel></rss>", { status: 200 }),
          ),
        );

      await config.sources[0]();

      const urls = fetchSpy.mock.calls.map((c) => decodeURIComponent(String(c[0])));
      expect(urls.some((u) => u.includes(expectedUrlPart))).toBe(true);
    });
  }
});
