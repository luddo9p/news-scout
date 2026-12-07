import { describe, it, expect, vi, beforeEach } from "vitest";
import { fetchTerminalFeed } from "../../src/sources/fetch-terminalfeed.js";

describe("fetchTerminalFeed", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("should keep the 10-star floor and 24h window for the default tech-ai call", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ items: [] }), { status: 200 }),
      );

    await fetchTerminalFeed();

    const query = new URL(fetchSpy.mock.calls[0][0] as string).searchParams.get("q");
    expect(query).toContain("created:>");
    expect(query).toContain("stars:>10");
  });

  it("should map stargazers_count into score so the email shows the star count", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          items: [
            {
              full_name: "acme/agent-skill",
              html_url: "https://github.com/acme/agent-skill",
              description: "A skill for AI agents",
              stargazers_count: 42,
            },
          ],
        }),
        { status: 200 },
      ),
    );

    const result = await fetchTerminalFeed("skills agent in:name,description");

    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toMatchObject({
      title: "acme/agent-skill",
      url: "https://github.com/acme/agent-skill",
      source: "GitHub Trending",
      score: 42,
    });
  });
});
