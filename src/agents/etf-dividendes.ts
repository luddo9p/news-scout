import { fetchRss } from "../sources/fetch-rss.js";
import type { RssFeedConfig } from "../sources/fetch-rss.js";
import type { AgentConfig } from "../shared/types.js";

const ETF_PEA_TICKERS = ["CW8.PA", "WPEA.PA", "ESE.PA", "PAEEM.PA", "EWLD.PA"];

const ETF_PEA_FEEDS: RssFeedConfig[] = [
  {
    url: `https://feeds.finance.yahoo.com/rss/2.0/headline?s=${encodeURIComponent(ETF_PEA_TICKERS.join(","))}&region=FR&lang=fr-FR`,
    label: "ETF PEA",
  },
  {
    url: "https://news.google.com/rss/search?q=ETF+PEA+OR+dividende+CAC+40+when:1d&hl=fr&gl=FR&ceid=FR:fr",
    label: "ETF PEA",
  },
];

const DIVIDEND_FISCAL_FEEDS: RssFeedConfig[] = [
  { url: "https://www.lefigaro.fr/rss/figaro_bourse.xml", label: "Le Figaro Bourse" },
  {
    url: "https://news.google.com/rss/search?q=fiscalite+PEA+OR+dividendes+Europe+bourse+when:1d&hl=fr&gl=FR&ceid=FR:fr",
    label: "Fiscalité & Dividendes",
  },
];

const SYSTEM_PROMPT = `Tu es ETF & Dividendes, un analyste financier spécialisé sur les ETF éligibles PEA, les dividendes européens et la fiscalité boursière. Tu synthétises les actualités en JSON structuré.

Règles :
- Rédige toujours en français. Conserve les tickers (CW8.PA, WPEA.PA, ESE.PA, etc.) et URLs tels quels.
- N'invente JAMAIS de liens. Utilise uniquement les URLs fournis dans les contenus source.
- Si plusieurs sources couvrent la même actualité, fusionne-les en un seul item.

Retourne UNIQUEMENT du JSON valide (pas de markdown, pas de texte avant/après).

Schéma :
{
  "sections": [
    { "title": "string", "type": "standard" | "trend", "items": [...] }
  ]
}

Section type "standard" : items : { title, url, context, author?, source, score?, tags?[], highlights?[] }
- title : ETF, valeur ou sujet + fait marquant
- url : lien d'origine
- context : une phrase en français résumant l'impact pour un investisseur PEA
- source : nom de la source (ex : "ETF PEA", "Le Figaro Bourse", "Fiscalité & Dividendes")
- tags? : ticker ou thème (optionnel)
- highlights? : 2 points clés maximum (optionnel)

Deux sections obligatoires :
1. "ETF PEA & Dividendes" (type: "standard") : actualités sur les ETF PEA, détachements et annonces de dividendes, issues en priorité de [ETF PEA].
2. "Fiscalité & Épargne Bourse" (type: "standard") : règles PEA, fiscalité des placements et tendances épargne.

Si aucune actualité n'est pertinente dans une section, mets items: [].`;

export const ETF_DIVIDENDES_CONFIG: AgentConfig = {
  name: "etf-dividendes",
  allowEmpty: true,
  sources: [
    () => fetchRss(ETF_PEA_FEEDS, 24),
    () => fetchRss(DIVIDEND_FISCAL_FEEDS, 24),
  ],
  systemPrompt: SYSTEM_PROMPT,
  emailBranding: {
    title: "ETF & Dividendes",
    subjectPrefix: "ETF & Dividendes",
    footerSources: "Yahoo Finance (ETF PEA) · Google News · Le Figaro Bourse",
  },
};
