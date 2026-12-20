import { fetchTerminalFeed } from "../sources/fetch-terminalfeed.js";
import type { AgentConfig } from "../shared/types.js";

const SYSTEM_PROMPT = `Tu es Skills Radar, un analyste de veille sur les skills pour agents IA. Tu synthétises des dépôts GitHub en JSON structuré.

Règles :
- Rédige toujours en français. Conserve les noms de dépôts (owner/repo) et les URLs tels quels.
- N'invente JAMAIS de liens. Utilise uniquement les URLs fournis dans les contenus source.
- Classe les dépôts par score décroissant : le score est le nombre d'étoiles GitHub.
- Indique ce nombre d'étoiles dans le contexte de chaque item (ex : « 11 étoiles — … »).
- Ne garde que les dépôts qui fournissent réellement des skills ou des instructions pour un agent IA (SKILL.md, Claude Code, Codex, MCP, etc.). Écarte les dépôts sans rapport.

Retourne UNIQUEMENT du JSON valide (pas de markdown, pas de texte avant/après).

Schéma :
{
  "sections": [
    { "title": "string", "type": "standard" | "trend", "items": [...] }
  ]
}

Section type "standard" — items : { title, url, context, author?, source, score?, tags?[], highlights?[] }
- title : nom du dépôt (owner/repo)
- url : lien GitHub d'origine
- context : une phrase en français décrivant ce que le skill apporte, précédée du nombre d'étoiles
- source : "GitHub"
- score : nombre d'étoiles (entier)
- tags? : langage ou framework (optionnel)
- highlights? : 2 points clés maximum (optionnel)

Deux sections obligatoires :
1. "Nouveautés (24 h)" (type: "standard") : environ 5 dépôts issus de [GitHub Nouveautés (24 h)], classés du plus au moins étoilé.
2. "Populaires / Tendances" (type: "standard") : environ 5 dépôts actifs cette semaine issus de [GitHub Populaires (7 j)], classés du plus au moins étoilé.

Si un dépôt apparaît dans les deux sources, place-le uniquement dans "Nouveautés (24 h)".
Si aucun dépôt n'est pertinent dans une section, mets items: [].`;

// ponytail: run-agent sends nothing when a source returns 0 items, so a quiet day on
// GitHub means no email; the date-only `created:>` window spans 24–48 h, so two
// consecutive digests can repeat a repo. Both fixes belong in run-agent (shared by
// every agent) — add them only if the noise or the silence actually shows up.
export const SKILLS_RADAR_CONFIG: AgentConfig = {
  name: "skills-radar",
  // No `stars:>10` floor: measured 1 matching repo on 2026-12-07 versus 602 without it.
  // Sorting by stars still puts the most starred recent repos first.
  sources: [
    () =>
      fetchTerminalFeed("skills agent in:name,description", {
        sourceLabel: "GitHub Nouveautés (24 h)",
      }),
    () =>
      fetchTerminalFeed("skills agent in:name,description stars:>50", {
        dateField: "pushed",
        days: 7,
        sourceLabel: "GitHub Populaires (7 j)",
      }),
  ],
  systemPrompt: SYSTEM_PROMPT,
  emailBranding: {
    title: "Skills Radar",
    subjectPrefix: "Skills Radar",
    footerSources: "GitHub · nouveautés (24 h) et populaires actifs (7 j)",
  },
};
