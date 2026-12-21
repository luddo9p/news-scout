import { fetchRss } from "../sources/fetch-rss.js";
import type { RssFeedConfig } from "../sources/fetch-rss.js";
import type { AgentConfig } from "../shared/types.js";

const US_TECH_TICKERS = [
  "NVDA",
  "AAPL",
  "MSFT",
  "GOOGL",
  "AMZN",
  "META",
  "TSM",
  "ASML.AS",
  "^NDX",
];

const US_TECH_FEEDS: RssFeedConfig[] = [
  {
    url: `https://feeds.finance.yahoo.com/rss/2.0/headline?s=${encodeURIComponent(US_TECH_TICKERS.join(","))}&region=US&lang=en-US`,
    label: "US Tech & Semis",
  },
];

const US_TECH_NEWS_FEEDS: RssFeedConfig[] = [
  {
    url: "https://news.google.com/rss/search?q=Nvidia+OR+Apple+OR+Microsoft+OR+Nasdaq+bourse+when:1d&hl=fr&gl=FR&ceid=FR:fr",
    label: "Google News US Tech",
  },
  { url: "https://www.lefigaro.fr/rss/figaro_bourse.xml", label: "Le Figaro Bourse" },
];

const SYSTEM_PROMPT = `Tu es US Tech Stocks, un analyste financier spécialisé sur les Big Tech américaines, les semi-conducteurs (Nvidia, TSMC, ASML) et le Nasdaq 100. Tu synthétises les actualités en JSON structuré.

Règles :
- Rédige toujours en français. Conserve les noms de sociétés, tickers et URLs tels quels.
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
- title : société ou indice + fait marquant
- url : lien d'origine
- context : une phrase en français résumant l'impact boursier (résultats, guidance, capex IA, régulation)
- source : nom de la source (ex : "US Tech & Semis", "Google News US Tech", "Le Figaro Bourse")
- tags? : ticker ou thème (optionnel)
- highlights? : 2 points clés maximum (optionnel)

Deux sections obligatoires :
1. "Big Tech & Semi-conducteurs" (type: "standard") : actualités majeures sur Nvidia, Apple, Microsoft, Alphabet, Amazon, Meta, TSMC et ASML, issues en priorité de [US Tech & Semis].
2. "Nasdaq & Tendances US" (type: "standard") : mouvements du Nasdaq 100 et actualités tech américaines.

Si aucune actualité n'est pertinente dans une section, mets items: [].`;

export const US_TECH_STOCKS_CONFIG: AgentConfig = {
  name: "us-tech-stocks",
  allowEmpty: true,
  sources: [
    () => fetchRss(US_TECH_FEEDS, 24),
    () => fetchRss(US_TECH_NEWS_FEEDS, 24),
  ],
  systemPrompt: SYSTEM_PROMPT,
  emailBranding: {
    title: "US Tech Stocks",
    subjectPrefix: "US Tech Stocks",
    footerSources: "Yahoo Finance (US Tech & Semis) · Google News · Le Figaro Bourse",
  },
};
