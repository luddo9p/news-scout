import { fetchRss } from "../sources/fetch-rss.js";
import type { RssFeedConfig } from "../sources/fetch-rss.js";
import type { AgentConfig } from "../shared/types.js";

const COMMODITIES_TICKERS = ["GC=F", "BZ=F", "EURUSD=X", "^TNX"];

const COMMODITIES_FEEDS: RssFeedConfig[] = [
  {
    url: `https://feeds.finance.yahoo.com/rss/2.0/headline?s=${encodeURIComponent(COMMODITIES_TICKERS.join(","))}&region=US&lang=en-US`,
    label: "Matières Premières & FX",
  },
];

const MACRO_FX_FEEDS: RssFeedConfig[] = [
  {
    url: "https://news.google.com/rss/search?q=or+bourse+OR+petrole+Brent+OR+EUR+USD+OR+taux+10+ans+when:1d&hl=fr&gl=FR&ceid=FR:fr",
    label: "Google News Macro & FX",
  },
  { url: "https://www.lefigaro.fr/rss/figaro_bourse.xml", label: "Le Figaro Bourse" },
];

const SYSTEM_PROMPT = `Tu es Commodities & FX, un analyste macro spécialisé sur l'or, le pétrole Brent, la parité EUR/USD et les taux souverains (US 10 ans, OAT 10 ans). Tu synthétises les actualités en JSON structuré.

Règles :
- Rédige toujours en français. Conserve les niveaux de prix, taux, paires de devises et URLs tels quels.
- N'invente JAMAIS de liens. Utilise uniquement les URLs fournis dans les contenus source.
- Si plusieurs sources couvrent le même événement, fusionne-les en un seul item.

Retourne UNIQUEMENT du JSON valide (pas de markdown, pas de texte avant/après).

Schéma :
{
  "sections": [
    { "title": "string", "type": "standard" | "trend", "items": [...] }
  ]
}

Section type "standard" : items : { title, url, context, author?, source, score?, tags?[], highlights?[] }
- title : actif ou devise + mouvement marquant
- url : lien d'origine
- context : une phrase en français résumant le catalyseur et l'impact marché
- source : nom de la source (ex : "Matières Premières & FX", "Google News Macro & FX", "Le Figaro Bourse")
- tags? : actif ou thème (optionnel)
- highlights? : 2 points clés maximum (optionnel)

Deux sections obligatoires :
1. "Or, Pétrole & Devises" (type: "standard") : évolutions et catalyseurs sur l'or, le Brent et l'EUR/USD, issus en priorité de [Matières Premières & FX].
2. "Taux Souverains & Macro" (type: "standard") : mouvements sur le US 10Y, l'OAT 10 ans et les matières premières.

Si aucune actualité n'est pertinente dans une section, mets items: [].`;

export const COMMODITIES_FX_CONFIG: AgentConfig = {
  name: "commodities-fx",
  allowEmpty: true,
  sources: [
    () => fetchRss(COMMODITIES_FEEDS, 24),
    () => fetchRss(MACRO_FX_FEEDS, 24),
  ],
  systemPrompt: SYSTEM_PROMPT,
  emailBranding: {
    title: "Commodities & FX",
    subjectPrefix: "Commodities & FX",
    footerSources: "Yahoo Finance (Or, Brent, EUR/USD, US 10Y) · Google News · Le Figaro Bourse",
  },
};
