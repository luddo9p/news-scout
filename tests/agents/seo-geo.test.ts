import { describe, it, expect, vi, beforeEach } from "vitest";
import { SEO_GEO_CONFIG } from "../../src/agents/seo-geo.js";

describe("seo-geo agent", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("should configure seo-geo with allowEmpty, two sources, expected URLs, and JSON sections", async () => {
    expect(SEO_GEO_CONFIG.name).toBe("seo-geo");
    expect(SEO_GEO_CONFIG.allowEmpty).toBe(true);
    expect(SEO_GEO_CONFIG.sources).toHaveLength(2);
    expect(SEO_GEO_CONFIG.systemPrompt).toContain("SEO Technique & Google Search");
    expect(SEO_GEO_CONFIG.systemPrompt).toContain("GEO & Recherche IA");
    expect(SEO_GEO_CONFIG.systemPrompt).toContain("JSON");

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(() =>
        Promise.resolve(
          new Response("<rss><channel></channel></rss>", { status: 200 }),
        ),
      );

    await SEO_GEO_CONFIG.sources[0]();
    await SEO_GEO_CONFIG.sources[1]();

    const urls = fetchSpy.mock.calls.map((c) => decodeURIComponent(String(c[0])));
    expect(
      urls.some((u) => u.includes("developers.google.com/search/blog/feeds/posts/default")),
    ).toBe(true);
    expect(urls.some((u) => u.includes("news.google.com/rss/search"))).toBe(true);
  });
});
