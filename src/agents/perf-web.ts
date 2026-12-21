import { fetchRss } from "../sources/fetch-rss.js";
import type { RssFeedConfig } from "../sources/fetch-rss.js";
import type { AgentConfig } from "../shared/types.js";

const PERF_WEB_MAX_AGE_HOURS = 168;

const BROWSER_PERF_FEEDS: RssFeedConfig[] = [
  { url: "https://web.dev/static/blog/feed.xml", label: "web.dev" },
  {
    url: "https://developer.chrome.com/static/blog/feed.xml",
    label: "Chrome for Developers",
  },
  { url: "https://webkit.org/feed/", label: "WebKit Blog" },
];

const FRONTEND_CRAFT_FEEDS: RssFeedConfig[] = [
  { url: "https://www.smashingmagazine.com/feed/", label: "Smashing Magazine" },
];

const SYSTEM_PROMPT = `Tu es Perf Web, un expert performance web et navigateurs. Tu synthétises des articles techniques en JSON structuré.

Règles :
- Rédige toujours en français. Conserve les noms d'APIs, propriétés CSS, métriques Core Web Vitals et URLs tels quels.
- N'invente JAMAIS de liens. Utilise uniquement les URLs fournis dans les contenus source.
- Si plusieurs sources couvrent le même sujet, fusionne-les en un seul item.

Retourne UNIQUEMENT du JSON valide (pas de markdown, pas de texte avant/après).

Schéma :
{
  "sections": [
    { "title": "string", "type": "standard" | "trend", "items": [...] }
  ]
}

Section type "standard" : items : { title, url, context, author?, source, score?, tags?[], highlights?[] }
- title : titre clair en français
- url : lien d'origine
- context : une phrase en français résumant l'impact performance, rendu ou compatibilité navigateur
- source : nom de la source (ex : "web.dev", "Chrome for Developers", "WebKit Blog")
- tags? : mots-clés techniques (optionnel)
- highlights? : 2 points clés maximum (optionnel)

Deux sections obligatoires :
1. "Performances & Navigateurs" (type: "standard") : Core Web Vitals, Chrome, Safari/WebKit et optimisation du rendu.
2. "CSS, UX & Bonnes Pratiques" (type: "standard") : nouveautés CSS, accessibilité et patterns front-end.

Si aucun article n'est pertinent dans une section, mets items: [].`;

export const PERF_WEB_CONFIG: AgentConfig = {
  name: "perf-web",
  allowEmpty: true,
  sources: [
    () => fetchRss(BROWSER_PERF_FEEDS, PERF_WEB_MAX_AGE_HOURS),
    () => fetchRss(FRONTEND_CRAFT_FEEDS, PERF_WEB_MAX_AGE_HOURS),
  ],
  systemPrompt: SYSTEM_PROMPT,
  emailBranding: {
    title: "Perf Web",
    subjectPrefix: "Perf Web",
    footerSources: "web.dev · Chrome for Developers · WebKit Blog · Smashing Magazine",
  },
};
