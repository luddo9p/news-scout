import { describe, it, expect, vi, beforeEach } from "vitest";
import { SKILLS_RADAR_CONFIG } from "../../src/agents/skills-radar.js";

describe("SKILLS_RADAR_CONFIG", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("should declare its own agent name and two GitHub sources", () => {
    expect(SKILLS_RADAR_CONFIG.name).toBe("skills-radar");
    expect(SKILLS_RADAR_CONFIG.sources).toHaveLength(2);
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
    expect(result.source).toBe("GitHub Nouveautés (24 h)");
    expect(result.error).toBeUndefined();
  });

  it("should ask GitHub for popular active skill repos over 7 days", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ items: [] }), { status: 200 }),
      );

    const result = await SKILLS_RADAR_CONFIG.sources[1]();

    const url = new URL(fetchSpy.mock.calls[0][0] as string);
    const query = url.searchParams.get("q") ?? "";
    expect(query).toContain("pushed:>");
    expect(query).toContain("skills agent in:name,description");
    expect(query).toContain("stars:>50");
    expect(url.searchParams.get("sort")).toBe("stars");
    expect(result.source).toBe("GitHub Populaires (7 j)");
    expect(result.error).toBeUndefined();
  });

  it("should prompt for a French, star-ranked JSON digest with two sections", () => {
    expect(SKILLS_RADAR_CONFIG.systemPrompt).toContain("Nouveautés (24 h)");
    expect(SKILLS_RADAR_CONFIG.systemPrompt).toContain("Populaires / Tendances");
    expect(SKILLS_RADAR_CONFIG.systemPrompt).toContain("étoiles");
    expect(SKILLS_RADAR_CONFIG.systemPrompt).toContain("JSON");
  });

  it("should brand the daily email", () => {
    expect(SKILLS_RADAR_CONFIG.emailBranding.subjectPrefix).toBe("Skills Radar");
  });
});
