import { describe, it, expect, vi, beforeEach } from "vitest";
import { SEC_ALERTS_CONFIG } from "../../src/agents/sec-alerts.js";

describe("SEC_ALERTS_CONFIG", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("should declare its own agent name, allowEmpty, and one filtered security source", () => {
    expect(SEC_ALERTS_CONFIG.name).toBe("sec-alerts");
    expect(SEC_ALERTS_CONFIG.allowEmpty).toBe(true);
    expect(SEC_ALERTS_CONFIG.sources).toHaveLength(1);
  });

  it("should keep stack-related advisories and drop unrelated ones", async () => {
    const pubDate = new Date().toUTCString();
    const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Security</title>
    <item>
      <title>CVE-2026-1234 in Node.js HTTP parser</title>
      <link>https://example.com/node-cve</link>
      <description>Affects Node.js 22</description>
      <pubDate>${pubDate}</pubDate>
    </item>
    <item>
      <title>Vulnerability in Cisco IOS XE</title>
      <link>https://example.com/cisco-cve</link>
      <description>Router firmware issue</description>
      <pubDate>${pubDate}</pubDate>
    </item>
  </channel>
</rss>`;

    vi.spyOn(globalThis, "fetch").mockImplementation(() =>
      Promise.resolve(new Response(rssXml, { status: 200 })),
    );

    const result = await SEC_ALERTS_CONFIG.sources[0]();

    expect(result.items).toHaveLength(1);
    expect(result.items[0].title).toContain("Node.js");
  });

  it("should prompt for French security JSON sections", () => {
    expect(SEC_ALERTS_CONFIG.systemPrompt).toContain("Alertes critiques");
    expect(SEC_ALERTS_CONFIG.systemPrompt).toContain("Avis à surveiller");
    expect(SEC_ALERTS_CONFIG.systemPrompt).toContain("JSON");
  });
});
