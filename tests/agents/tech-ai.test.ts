import { describe, it, expect, vi, beforeEach } from "vitest";
import { TECH_AI_CONFIG } from "../../src/agents/tech-ai.js";

describe("TECH_AI_CONFIG", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("should have the correct agent name", () => {
    expect(TECH_AI_CONFIG.name).toBe("tech-ai");
  });

  it("should define 8 source fetchers", () => {
    expect(TECH_AI_CONFIG.sources).toHaveLength(8);
  });

  it("should have systemPrompt with AI/tech sections in JSON format", () => {
    expect(TECH_AI_CONFIG.systemPrompt).toContain("À lire absolument");
    expect(TECH_AI_CONFIG.systemPrompt).toContain("Nouveaux Outils");
    expect(TECH_AI_CONFIG.systemPrompt).toContain("Tendances");
    expect(TECH_AI_CONFIG.systemPrompt).toContain("JSON");
  });

  it("should not contain HTML instructions in systemPrompt", () => {
    expect(TECH_AI_CONFIG.systemPrompt).not.toContain("<h2");
    expect(TECH_AI_CONFIG.systemPrompt).not.toContain("style=");
  });

  it("should have emailBranding for Agent Scout", () => {
    expect(TECH_AI_CONFIG.emailBranding.title).toBe("Agent Scout");
    expect(TECH_AI_CONFIG.emailBranding.subjectPrefix).toBe("Agent Scout");
  });

  it("should apply minPoints=20 on Hacker News source", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(() =>
        Promise.resolve(new Response(JSON.stringify({ hits: [] }), { status: 200 })),
      );

    await TECH_AI_CONFIG.sources[1]();

    const calledUrl = fetchSpy.mock.calls[0][0] as string;
    expect(calledUrl).toContain("points>20");
  });

  it("should filter GitHub source for AI/LLM/agent repos", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ items: [] }), { status: 200 }),
      );

    const result = await TECH_AI_CONFIG.sources[6]();

    const query = new URL(fetchSpy.mock.calls[0][0] as string).searchParams.get("q") ?? "";
    expect(query).toContain("ai OR llm OR agent stars:>10");
    expect(result.source).toBe("GitHub AI Trending");
  });

  it("should filter Lobste.rs source by AI tags", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify([
          {
            title: "Kernel tuning",
            url: "https://example.com/kernel",
            tags: ["linux"],
          },
          {
            title: "New LLM agent",
            url: "https://example.com/llm-agent",
            tags: ["ai", "programming"],
          },
        ]),
        { status: 200 },
      ),
    );

    const result = await TECH_AI_CONFIG.sources[7]();

    expect(result.items).toHaveLength(1);
    expect(result.items[0].title).toBe("New LLM agent");
  });
});