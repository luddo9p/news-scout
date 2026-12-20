import { describe, it, expect, vi, beforeEach } from "vitest";
import { STACK_RADAR_CONFIG } from "../../src/agents/stack-radar.js";

describe("STACK_RADAR_CONFIG", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("should declare its own agent name, allowEmpty, and two release sources", () => {
    expect(STACK_RADAR_CONFIG.name).toBe("stack-radar");
    expect(STACK_RADAR_CONFIG.allowEmpty).toBe(true);
    expect(STACK_RADAR_CONFIG.sources).toHaveLength(2);
  });

  it("should fetch GitHub release feeds without Tailwind", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(() =>
        Promise.resolve(
          new Response("<feed><title>Releases</title></feed>", { status: 200 }),
        ),
      );

    await STACK_RADAR_CONFIG.sources[0]();
    await STACK_RADAR_CONFIG.sources[1]();

    const urls = fetchSpy.mock.calls.map((c) => String(c[0]));
    expect(urls.some((u) => u.includes("nuxt/nuxt/releases.atom"))).toBe(true);
    expect(urls.some((u) => u.includes("greensock/GSAP/releases.atom"))).toBe(true);
    expect(urls.some((u) => u.toLowerCase().includes("tailwind"))).toBe(false);
  });

  it("should prompt for French release JSON sections", () => {
    expect(STACK_RADAR_CONFIG.systemPrompt).toContain(
      "Mises à jour majeures & Breaking Changes",
    );
    expect(STACK_RADAR_CONFIG.systemPrompt).toContain("Correctifs & Patchs notables");
    expect(STACK_RADAR_CONFIG.systemPrompt).toContain("JSON");
  });
});
