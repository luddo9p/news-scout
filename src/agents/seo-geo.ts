import { fetchRss } from "../sources/fetch-rss.js";
import type { RssFeedConfig } from "../sources/fetch-rss.js";
import type { AgentConfig } from "../shared/types.js";

const SEO_GEO_MAX_AGE_HOURS = 168;

const SEO_CORE_FEEDS: RssFeedConfig[] = [
  { url: "https://developers.google.com/search/blog/feeds/posts/default", label: "Google Search Central" },
  { url: "https://www.seroundtable.com/index.xml", label: "Search Engine Roundtable" },
  { url: "https://searchengineland.com/feed", label: "Search Engine Land" },
];

const GEO_AI_SEARCH_FEEDS: RssFeedConfig[] = [
  { url: "https://ahrefs.com/blog/feed/", label: "Ahrefs Blog" },
  { url: "https://www.abondance.com/feed", label: "Abondance" },
  {
    url: "https://news.google.com/rss/search?q=(%22AI+Overviews%22+OR+%22AI+Mode%22+OR+%22GEO%22+OR+%22llms.txt%22)+SEO+when:7d&hl=en-US&gl=US&ceid=US:en",
    label: "Google News GEO & AI Search",
  },
];

const SYSTEM_PROMPT = `Tu es SEO & GEO, un expert SEO technique et optimisation pour la recherche IA (GEO). Tu synthétises les actualités Search et IA en JSON structuré.

Règles :
- Rédige toujours en français. Conserve les termes SEO/GEO, noms de mises à jour (Core Update, AI Overviews, AI Mode, llms.txt) et URLs tels quels.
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
- context : une phrase en français résumant l'impact visibilité, indexation ou stratégie SEO/GEO
- source : nom de la source (ex : "Google Search Central", "Search Engine Roundtable", "Search Engine Land", "Ahrefs Blog", "Abondance")
- tags? : mots-clés techniques (optionnel)
- highlights? : 2 points clés maximum (optionnel)

Deux sections obligatoires :
1. "SEO Technique & Google Search" (type: "standard") : Core Updates, Google Search Central, indexation, crawl, Search Console et données structurées.
2. "GEO & Recherche IA" (type: "standard") : AI Overviews, AI Mode, ChatGPT/Perplexity Search, visibilité LLM, citations IA et llms.txt.

Si aucun article n'est pertinent dans une section, mets items: [].`;

export const SEO_GEO_CONFIG: AgentConfig = {
  name: "seo-geo",
  allowEmpty: true,
  sources: [
    () => fetchRss(SEO_CORE_FEEDS, SEO_GEO_MAX_AGE_HOURS),
    () => fetchRss(GEO_AI_SEARCH_FEEDS, SEO_GEO_MAX_AGE_HOURS),
  ],
  systemPrompt: SYSTEM_PROMPT,
  emailBranding: {
    title: "SEO & GEO",
    subjectPrefix: "SEO & GEO",
    footerSources:
      "Google Search Central · Search Engine Roundtable · Search Engine Land · Ahrefs · Abondance · Google News GEO",
  },
};
