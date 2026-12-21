import { fetchRss } from "../sources/fetch-rss.js";
import type { RssFeedConfig } from "../sources/fetch-rss.js";
import type { AgentConfig } from "../shared/types.js";

const SMALL_MID_FEEDS: RssFeedConfig[] = [
  {
    url: "https://news.google.com/rss/search?q=PEA-PME+OR+%22CAC+Mid%22+OR+%22small+caps%22+bourse+Paris+when:1d&hl=fr&gl=FR&ceid=FR:fr",
    label: "Small & Mid PEA",
  },
  {
    url: "https://news.google.com/rss/search?q=OPA+OR+%22objectif+de+cours%22+Euronext+Paris+PME+when:1d&hl=fr&gl=FR&ceid=FR:fr",
    label: "Small & Mid PEA",
  },
];

const PARIS_BOURSE_FEEDS: RssFeedConfig[] = [
  {
    url: "https://news.google.com/rss/search?q=Euronext+Paris+OR+%22CAC+Small%22+OR+resultats+chiffre+affaires+bourse+when:1d&hl=fr&gl=FR&ceid=FR:fr",
    label: "Google News Euronext",
  },
];

const SYSTEM_PROMPT = `Tu es Small & Mid PEA, un analyste actions spécialisé sur les petites et moyennes capitalisations françaises et européennes éligibles PEA / PEA-PME. Tu synthétises les actualités en JSON structuré.

Règles :
- Rédige toujours en français. Conserve les noms de sociétés, tickers et URLs tels quels.
- N'invente JAMAIS de liens. Utilise uniquement les URLs fournis dans les contenus source.
- Si plusieurs sources couvrent la même société, fusionne-les en un seul item.

Retourne UNIQUEMENT du JSON valide (pas de markdown, pas de texte avant/après).

Schéma :
{
  "sections": [
    { "title": "string", "type": "standard" | "trend", "items": [...] }
  ]
}

Section type "standard" : items : { title, url, context, author?, source, score?, tags?[], highlights?[] }
- title : société + fait marquant
- url : lien d'origine
- context : une phrase en français résumant l'impact (chiffre d'affaires, carnet de commandes, OPA, révision d'objectif)
- source : nom de la source (ex : "Small & Mid PEA", "Google News Euronext")
- tags? : secteur ou thème (optionnel)
- highlights? : 2 points clés maximum (optionnel)

Deux sections obligatoires :
1. "Small & Mid Caps PEA" (type: "standard") : publications, contrats et mouvements sur les valeurs PEA / PEA-PME issues en priorité de [Small & Mid PEA].
2. "OPA, Contrats & Objectifs" (type: "standard") : opérations financières, recommandations d'analystes et faits marquants sur Euronext Paris.

Si aucune actualité n'est pertinente dans une section, mets items: [].`;

export const SMALL_MID_PEA_CONFIG: AgentConfig = {
  name: "small-mid-pea",
  allowEmpty: true,
  sources: [
    () => fetchRss(SMALL_MID_FEEDS, 24),
    () => fetchRss(PARIS_BOURSE_FEEDS, 24),
  ],
  systemPrompt: SYSTEM_PROMPT,
  emailBranding: {
    title: "Small & Mid PEA",
    subjectPrefix: "Small & Mid PEA",
    footerSources: "Google News (Small & Mid PEA · Euronext)",
  },
};
