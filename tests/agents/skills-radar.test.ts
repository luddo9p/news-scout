import { describe, it, expect, vi, beforeEach } from "vitest";
import { SKILLS_RADAR_CONFIG } from "../../src/agents/skills-radar.js";

describe("SKILLS_RADAR_CONFIG", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("should declare its own agent name and a single GitHub source", () => {
    expect(SKILLS_RADAR_CONFIG.name).toBe("skills-radar");
    expect(SKILLS_RADAR_CONFIG.sources).toHaveLength(1);
  });

  it("should ask GitHub for recent skill repos ranked by stars, without the 10-star floor", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ items: [] }), { status: 200 }),
      );

    const result = await SKILLS_RADAR_CONFIG.sources[0]();

    const url = new URL(fetchSpy.mock.calls[0][0] as string);
    const query = url.searchParams.get("q") ?? "";
    expect(query).toContain("created:>");
    expect(query).toContain("skills agent in:name,description");
    // A 10-star floor returned only 1 repo on the day this agent was written: a daily
    // digest would have stayed silent. Ranking by stars replaces that filter.
    expect(query).not.toContain("stars:>10");
    expect(url.searchParams.get("sort")).toBe("stars");
    expect(result.error).toBeUndefined();
  });

  it("should prompt for a French, star-ranked JSON digest", () => {
    expect(SKILLS_RADAR_CONFIG.systemPrompt).toContain("Skills les plus étoilés");
    expect(SKILLS_RADAR_CONFIG.systemPrompt).toContain("étoiles");
    expect(SKILLS_RADAR_CONFIG.systemPrompt).toContain("JSON");
  });

  it("should brand the daily email", () => {
    expect(SKILLS_RADAR_CONFIG.emailBranding.subjectPrefix).toBe("Skills Radar");
  });
});
