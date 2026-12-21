import { TECH_AI_CONFIG } from "./agents/tech-ai.js";
import { LUXE_DIGITAL_CONFIG } from "./agents/luxe-digital.js";
import { SKILLS_RADAR_CONFIG } from "./agents/skills-radar.js";
import { STACK_RADAR_CONFIG } from "./agents/stack-radar.js";
import { SEC_ALERTS_CONFIG } from "./agents/sec-alerts.js";
import { MACRO_EARNINGS_CONFIG } from "./agents/macro-earnings.js";
import { PEA_LUXE_CONFIG } from "./agents/pea-luxe.js";
import { PERF_WEB_CONFIG } from "./agents/perf-web.js";
import { SEO_GEO_CONFIG } from "./agents/seo-geo.js";
import { ETF_DIVIDENDES_CONFIG } from "./agents/etf-dividendes.js";
import { IMMO_TAUX_CONFIG } from "./agents/immo-taux.js";
import { US_TECH_STOCKS_CONFIG } from "./agents/us-tech-stocks.js";
import { SMALL_MID_PEA_CONFIG } from "./agents/small-mid-pea.js";
import { COMMODITIES_FX_CONFIG } from "./agents/commodities-fx.js";
import { SCHANG_CONFIG, HIGGONS_CONFIG, MAUGEY_CONFIG, DUNAND_CONFIG } from "./agents/bourse-scout.js";
import { runAgent } from "./shared/run-agent.js";
import { runBourseScout } from "./bourse/run-bourse.js";
import { parseAgentName } from "./shared/agent-args.js";
import { sendFailureAlert } from "./shared/alert.js";

const STANDARD_AGENTS: Record<string, typeof TECH_AI_CONFIG> = {
  "tech-ai": TECH_AI_CONFIG,
  "luxe-digital": LUXE_DIGITAL_CONFIG,
  "skills-radar": SKILLS_RADAR_CONFIG,
  "stack-radar": STACK_RADAR_CONFIG,
  "sec-alerts": SEC_ALERTS_CONFIG,
  "macro-earnings": MACRO_EARNINGS_CONFIG,
  "pea-luxe": PEA_LUXE_CONFIG,
  "perf-web": PERF_WEB_CONFIG,
  "seo-geo": SEO_GEO_CONFIG,
  "etf-dividendes": ETF_DIVIDENDES_CONFIG,
  "immo-taux": IMMO_TAUX_CONFIG,
  "us-tech-stocks": US_TECH_STOCKS_CONFIG,
  "small-mid-pea": SMALL_MID_PEA_CONFIG,
  "commodities-fx": COMMODITIES_FX_CONFIG,
};

const BOURSE_AGENTS: Record<string, typeof SCHANG_CONFIG> = {
  "bourse-scout": SCHANG_CONFIG,
  "higgons-scout": HIGGONS_CONFIG,
  "maugey-scout": MAUGEY_CONFIG,
  "dunand-scout": DUNAND_CONFIG,
};

/** Warns on failure, then exits with the run's own status. */
async function finish(
  agentName: string,
  success: boolean,
  errors: string[],
): Promise<never> {
  if (!success) {
    await sendFailureAlert(agentName, errors);
  }
  process.exit(success ? 0 : 1);
}

const agentName = parseAgentName(process.argv);

if (BOURSE_AGENTS[agentName]) {
  const config = BOURSE_AGENTS[agentName];
  runBourseScout(config)
    .then(async (result) => {
      console.log(`[${config.branding.title}] Result:`, JSON.stringify(result, null, 2));
      await finish(config.name, result.success, result.errors);
    })
    .catch(async (err) => {
      console.error(`[${config.branding.title}] Fatal error:`, err);
      await finish(config.name, false, [
        err instanceof Error ? err.message : String(err),
      ]);
    });
} else if (STANDARD_AGENTS[agentName]) {
  const config = STANDARD_AGENTS[agentName];

  runAgent(config)
    .then(async (result) => {
      console.log(
        `[${config.emailBranding.title}] Result:`,
        JSON.stringify(result, null, 2),
      );
      await finish(config.name, result.success, result.errors);
    })
    .catch(async (err) => {
      console.error(`[${config.emailBranding.title}] Fatal error:`, err);
      await finish(config.name, false, [
        err instanceof Error ? err.message : String(err),
      ]);
    });
} else {
  const message = `Unknown agent: "${agentName}". Available: ${[...Object.keys(STANDARD_AGENTS), ...Object.keys(BOURSE_AGENTS)].join(", ")}`;
  console.error(message);
  // This is the failure class that ran silently in cron for two weeks: the alert is
  // the only trace the operator gets.
  await sendFailureAlert(agentName, [message]);
  process.exit(1);
}