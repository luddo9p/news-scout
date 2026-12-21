import { fetchRss } from "../sources/fetch-rss.js";
import type { RssFeedConfig } from "../sources/fetch-rss.js";
import { loadState } from "../bourse/persistence.js";
import {
  SCHANG_CONFIG,
  HIGGONS_CONFIG,
  MAUGEY_CONFIG,
  DUNAND_CONFIG,
} from "./bourse-scout.js";
import type { AgentConfig, SourceResult } from "../shared/types.js";

const MACRO_FEEDS: RssFeedConfig[] = [
  { url: "https://www.ecb.europa.eu/rss/press.html", label: "BCE" },
  { url: "https://www.federalreserve.gov/feeds/press_monetary.xml", label: "Federal Reserve" },
  {
    url: "https://feeds.finance.yahoo.com/rss/2.0/headline?s=%5EFCHI,%5EGSPC&region=FR&lang=fr-FR",
    label: "Yahoo Finance Indices",
  },
  {
    url: "https://news.google.com/rss/search?q=BCE+OR+Fed+OR+inflation+OR+%22taux+directeurs%22+bourse+when:1d&hl=fr&gl=FR&ceid=FR:fr",
    label: "Google News Macro",
  },
];

const EXCHANGE_SUFFIX: Record<string, string> = {
  EPA: ".PA",
  AMS: ".AS",
  FRA: ".F",
  ETR: ".DE",
  EBR: ".BR",
  BIT: ".MI",
  LON: ".L",
  SWX: ".SW",
  NYSE: "",
  NASDAQ: "",
};

export function toYahooSymbol(ticker: string): string | null {
  const trimmed = ticker.trim();
  if (!trimmed) return null;

  const colonIdx = trimmed.indexOf(":");
  if (colonIdx === -1) return trimmed;

  const exchange = trimmed.slice(0, colonIdx).toUpperCase();
  const symbol = trimmed.slice(colonIdx + 1).trim();
  if (!symbol) return null;

  const suffix = EXCHANGE_SUFFIX[exchange];
  return suffix !== undefined ? `${symbol}${suffix}` : symbol;
}

async function fetchPortfolioNews(): Promise<SourceResult> {
  const configs = [SCHANG_CONFIG, HIGGONS_CONFIG, MAUGEY_CONFIG, DUNAND_CONFIG];
  const states = await Promise.all(configs.map((c) => loadState(c.statePath)));

  const symbols = new Set<string>();
  for (const state of states) {
    if (!state) continue;
    for (const asset of state.suivi.assets) {
      if (asset.dateVente) continue;
      const symbol = toYahooSymbol(asset.ticker);
      if (symbol) symbols.add(symbol);
    }
  }

  if (symbols.size === 0) {
    return { source: "Portefeuilles suivis", items: [] };
  }

  const query = encodeURIComponent([...symbols].join(","));
  return fetchRss(
    [
      {
        url: `https://feeds.finance.yahoo.com/rss/2.0/headline?s=${query}&region=FR&lang=fr-FR`,
        label: "Portefeuilles suivis",
      },
    ],
    24,
  );
}

const SYSTEM_PROMPT = `Tu es Macro & Earnings, un analyste financier qui synthétise les actualités des valeurs en portefeuille et les annonces macroéconomiques majeures en JSON structuré.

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
- title : valeur ou sujet macro + fait marquant
- url : lien d'origine
- context : une phrase en français résumant l'impact (résultats, guidance, taux, marché)
- source : nom de la source (ex : "Portefeuilles suivis", "BCE", "Google News Macro")
- tags? : ticker ou thème (optionnel)
- highlights? : 2 points clés maximum (optionnel)

Deux sections obligatoires :
1. "Portefeuilles & Résultats" (type: "standard") : actualités, résultats et annonces sur les valeurs issues de [Portefeuilles suivis].
2. "Macro & Marchés" (type: "standard") : décisions BCE/Fed, taux, inflation et mouvements clés des marchés.

Si aucune actualité n'est pertinente dans une section, mets items: [].`;

export const MACRO_EARNINGS_CONFIG: AgentConfig = {
  name: "macro-earnings",
  allowEmpty: true,
  sources: [fetchPortfolioNews, () => fetchRss(MACRO_FEEDS, 24)],
  systemPrompt: SYSTEM_PROMPT,
  emailBranding: {
    title: "Macro & Earnings",
    subjectPrefix: "Macro & Earnings",
    footerSources: "Portefeuilles suivis · BCE · Fed · Yahoo Finance · Google News Macro",
  },
};
