import { fetchRss } from "../sources/fetch-rss.js";
import type { RssFeedConfig } from "../sources/fetch-rss.js";
import type { AgentConfig } from "../shared/types.js";

const IMMO_TAUX_FEEDS: RssFeedConfig[] = [
  {
    url: "https://news.google.com/rss/search?q=taux+credit+immobilier+France+OR+OAT+10+ans+when:1d&hl=fr&gl=FR&ceid=FR:fr",
    label: "Taux & Crédit",
  },
  {
    url: "https://news.google.com/rss/search?q=SCPI+rendement+OR+pierre+papier+when:1d&hl=fr&gl=FR&ceid=FR:fr",
    label: "SCPI",
  },
];

const IMMO_MARKET_FEEDS: RssFeedConfig[] = [
  {
    url: "https://news.google.com/rss/search?q=marche+immobilier+France+OR+prix+immobilier+OR+DPE+when:1d&hl=fr&gl=FR&ceid=FR:fr",
    label: "Google News Immobilier",
  },
];

const SYSTEM_PROMPT = `Tu es Immo & Taux, un analyste immobilier et patrimoine en France. Tu synthétises les actualités sur les taux de crédit, l'OAT 10 ans, les SCPI et le marché immobilier en JSON structuré.

Règles :
- Rédige toujours en français. Conserve les chiffres clés (taux, rendements, URLs) tels quels.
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
- title : sujet + chiffre ou fait marquant
- url : lien d'origine
- context : une phrase en français résumant l'impact pour un emprunteur ou investisseur
- source : nom de la source (ex : "Taux & Crédit", "SCPI", "Google News Immobilier")
- tags? : thème (optionnel)
- highlights? : 2 points clés maximum (optionnel)

Deux sections obligatoires :
1. "Taux, Crédit & SCPI" (type: "standard") : évolution des barèmes bancaires, OAT 10 ans, SCPI et pierre-papier.
2. "Marché Immobilier & Patrimoine" (type: "standard") : prix, fiscalité immobilière, DPE et tendances du marché.

Si aucune actualité n'est pertinente dans une section, mets items: [].`;

export const IMMO_TAUX_CONFIG: AgentConfig = {
  name: "immo-taux",
  allowEmpty: true,
  sources: [
    () => fetchRss(IMMO_TAUX_FEEDS, 24),
    () => fetchRss(IMMO_MARKET_FEEDS, 24),
  ],
  systemPrompt: SYSTEM_PROMPT,
  emailBranding: {
    title: "Immo & Taux",
    subjectPrefix: "Immo & Taux",
    footerSources: "Google News (Taux, SCPI & Immobilier)",
  },
};
