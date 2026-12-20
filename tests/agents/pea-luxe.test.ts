import { describe, it, expect, vi, beforeEach } from "vitest";
import { PEA_LUXE_CONFIG } from "../../src/agents/pea-luxe.js";

describe("PEA_LUXE_CONFIG", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("should declare its own agent name, allowEmpty, and two sources", () => {
    expect(PEA_LUXE_CONFIG.name).toBe("pea-luxe");
    expect(PEA_LUXE_CONFIG.allowEmpty).toBe(true);
    expect(PEA_LUXE_CONFIG.sources).toHaveLength(2);
  });

  it("should fetch Yahoo Finance headlines for PEA and CAC 40 luxury tickers", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(() =>
        Promise.resolve(
          new Response("<rss><channel></channel></rss>", { status: 200 }),
        ),
      );

    await PEA_LUXE_CONFIG.sources[0]();

    const calledUrl = decodeURIComponent(String(fetchSpy.mock.calls[0][0]));
    expect(calledUrl).toContain("MC.PA");
    expect(calledUrl).toContain("RMS.PA");
    expect(calledUrl).toContain("KER.PA");
    expect(calledUrl).toContain("OR.PA");
    expect(calledUrl).toContain("MONC.MI");
  });

  it("should prompt for French luxury PEA and CAC 40 JSON sections", () => {
    expect(PEA_LUXE_CONFIG.systemPrompt).toContain("Luxe PEA & CAC 40");
    expect(PEA_LUXE_CONFIG.systemPrompt).toContain("CAC 40 & Valeurs PEA");
    expect(PEA_LUXE_CONFIG.systemPrompt).toContain("JSON");
  });
});
