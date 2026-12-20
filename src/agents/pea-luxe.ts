import { fetchRss } from "../sources/fetch-rss.js";
import type { RssFeedConfig } from "../sources/fetch-rss.js";
import type { AgentConfig } from "../shared/types.js";

const LUXE_PEA_TICKERS = [
  "MC.PA",
  "RMS.PA",
  "KER.PA",
  "OR.PA",
  "EL.PA",
  "RI.PA",
  "RCO.PA",
  "ITP.PA",
  "MONC.MI",
  "RACE.MI",
];

const LUXE_PEA_FEEDS: RssFeedConfig[] = [
  {
    url: `https://feeds.finance.yahoo.com/rss/2.0/headline?s=${encodeURIComponent(LUXE_PEA_TICKERS.join(","))}&region=FR&lang=fr-FR`,
    label: "Luxe PEA & CAC 40",
  },
  {
    url: "https://news.google.com/rss/search?q=LVMH+OR+Hermes+OR+Kering+OR+EssilorLuxottica+bourse+when:1d&hl=fr&gl=FR&ceid=FR:fr",
    label: "Luxe PEA & CAC 40",
  },
];

const CAC40_PEA_FEEDS: RssFeedConfig[] = [
  {
    url: "https://feeds.finance.yahoo.com/rss/2.0/headline?s=%5EFCHI,AIR.PA,SU.PA,AI.PA,SAN.PA,TTE.PA,BNP.PA,SAF.PA,DG.PA,SGO.PA&region=FR&lang=fr-FR",
    label: "CAC 40",
  },
  { url: "https://www.lefigaro.fr/rss/figaro_bourse.xml", label: "Le Figaro Bourse" },
  {
    url: "https://news.google.com/rss/search?q=CAC+40+bourse+when:1d&hl=fr&gl=FR&ceid=FR:fr",
    label: "Google News CAC 40",
  },
];

const SYSTEM_PROMPT = `Tu es PEA & CAC 40 Luxe, un analyste financier spécialisé sur les actions éligibles au PEA et au CAC 40, avec un focus prioritaire sur le secteur du luxe. Tu synthétises les actualités en JSON structuré.

Règles :
- Rédige toujours en français. Conserve les noms de sociétés, tickers et URLs tels quels.
- N'invente JAMAIS de liens. Utilise uniquement les URLs fournis dans les contenus source.
- Donne la priorité aux valeurs luxe éligibles PEA et CAC 40 (LVMH, Hermès, Kering, L'Oréal, EssilorLuxottica, Moncler, Ferrari, Interparfums, Pernod Ricard, Rémy Cointreau).
- Si plusieurs sources couvrent la même actualité, fusionne-les en un seul item.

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
- context : une phrase en français résumant l'impact (chiffre d'affaires, résultats, objectif de cours, tendance secteur)
- source : nom de la source (ex : "Luxe PEA & CAC 40", "Le Figaro Bourse", "Google News CAC 40")
- tags? : ticker ou secteur (optionnel)
- highlights? : 2 points clés maximum (optionnel)

Deux sections obligatoires :
1. "Luxe PEA & CAC 40" (type: "standard") : actualités, résultats, ventes et recommandations d'analystes sur les valeurs luxe PEA et CAC 40, issues en priorité de [Luxe PEA & CAC 40].
2. "CAC 40 & Valeurs PEA" (type: "standard") : faits marquants du jour sur le CAC 40 et les autres valeurs éligibles PEA.

Si aucune actualité n'est pertinente dans une section, mets items: [].`;

export const PEA_LUXE_CONFIG: AgentConfig = {
  name: "pea-luxe",
  allowEmpty: true,
  sources: [
    () => fetchRss(LUXE_PEA_FEEDS, 24),
    () => fetchRss(CAC40_PEA_FEEDS, 24),
  ],
  systemPrompt: SYSTEM_PROMPT,
  emailBranding: {
    title: "PEA & CAC 40 Luxe",
    subjectPrefix: "PEA & CAC 40 Luxe",
    footerSources: "Yahoo Finance (Luxe PEA & CAC 40) · Le Figaro Bourse · Google News",
  },
};
