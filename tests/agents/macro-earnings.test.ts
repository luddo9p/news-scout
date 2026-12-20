import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  MACRO_EARNINGS_CONFIG,
  toYahooSymbol,
} from "../../src/agents/macro-earnings.js";
import * as persistence from "../../src/bourse/persistence.js";

describe("toYahooSymbol", () => {
  it("should convert exchange-prefixed tickers to Yahoo Finance symbols", () => {
    expect(toYahooSymbol("EPA:CA")).toBe("CA.PA");
    expect(toYahooSymbol("AMS:ARCAD")).toBe("ARCAD.AS");
    expect(toYahooSymbol("NASDAQ:AAPL")).toBe("AAPL");
    expect(toYahooSymbol("  ")).toBeNull();
  });
});

describe("MACRO_EARNINGS_CONFIG", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("should declare its own agent name, allowEmpty, and two sources", () => {
    expect(MACRO_EARNINGS_CONFIG.name).toBe("macro-earnings");
    expect(MACRO_EARNINGS_CONFIG.allowEmpty).toBe(true);
    expect(MACRO_EARNINGS_CONFIG.sources).toHaveLength(2);
  });

  it("should return empty items when no portfolio state exists", async () => {
    vi.spyOn(persistence, "loadState").mockResolvedValue(null);

    const result = await MACRO_EARNINGS_CONFIG.sources[0]();

    expect(result.source).toBe("Portefeuilles suivis");
    expect(result.items).toEqual([]);
  });

  it("should query Yahoo Finance only for open portfolio positions", async () => {
    vi.spyOn(persistence, "loadState")
      .mockResolvedValueOnce({
        lastUpdated: "2026-12-20T00:00:00.000Z",
        suivi: {
          year: 2026,
          label: "Suivi 2026",
          isCurrent: true,
          performance: "+10%",
          assets: [
            {
              ticker: "EPA:CA",
              nom: "Carrefour",
              dateAchat: "2026-01-10",
              coursAchat: 15,
              dateVente: "",
              coursVente: 0,
              plusMinusValue: "+5%",
            },
            {
              ticker: "EPA:AIR",
              nom: "Airbus",
              dateAchat: "2026-01-10",
              coursAchat: 140,
              dateVente: "2026-06-01",
              coursVente: 160,
              plusMinusValue: "+14%",
            },
          ],
        },
      })
      .mockResolvedValue(null);

    const pubDate = new Date().toUTCString();
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        `<rss version="2.0"><channel><item><title>Carrefour Q4</title><link>https://example.com/ca</link><pubDate>${pubDate}</pubDate></item></channel></rss>`,
        { status: 200 },
      ),
    );

    const result = await MACRO_EARNINGS_CONFIG.sources[0]();

    const calledUrl = String(fetchSpy.mock.calls[0][0]);
    expect(calledUrl).toContain("CA.PA");
    expect(calledUrl).not.toContain("AIR.PA");
    expect(result.items).toHaveLength(1);
  });

  it("should prompt for French macro and portfolio JSON sections", () => {
    expect(MACRO_EARNINGS_CONFIG.systemPrompt).toContain(
      "Portefeuilles & Résultats",
    );
    expect(MACRO_EARNINGS_CONFIG.systemPrompt).toContain("Macro & Marchés");
    expect(MACRO_EARNINGS_CONFIG.systemPrompt).toContain("JSON");
  });
});
