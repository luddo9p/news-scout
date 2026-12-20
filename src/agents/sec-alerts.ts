import { fetchRss } from "../sources/fetch-rss.js";
import type { RssFeedConfig } from "../sources/fetch-rss.js";
import type { AgentConfig, SourceResult } from "../shared/types.js";

const SEC_FEEDS: RssFeedConfig[] = [
  { url: "https://www.cert.ssi.gouv.fr/alerte/feed/", label: "CERT-FR Alerte" },
  { url: "https://www.cert.ssi.gouv.fr/avis/feed/", label: "CERT-FR Avis" },
  { url: "https://nodejs.org/en/feed/vulnerability.xml", label: "Node.js Security" },
  { url: "https://aws.amazon.com/security/security-bulletins/rss/feed/", label: "AWS Security" },
];

const STACK_PATTERN =
  /\b(node(?:\.js)?|npm|nuxt|nitro|vue|vite|typescript|javascript|docker|aws|cloudfront|lambda|s3|cloudflare|shopify|nginx|openssl|linux|v8)\b/i;

async function fetchFilteredSecFeeds(): Promise<SourceResult> {
  const result = await fetchRss(SEC_FEEDS, 24);
  const items = result.items.filter((item) =>
    STACK_PATTERN.test(`${item.title} ${item.context}`),
  );
  return { ...result, items };
}

const SYSTEM_PROMPT = `Tu es Sec Alerts, un analyste sécurité qui filtre les alertes CVE et bulletins de vulnérabilité pour une stack web (Node.js, npm, Nuxt, Vue, Vite, TypeScript, Docker, AWS, Cloudflare, Shopify, Linux, Nginx, OpenSSL). Tu retournes du JSON structuré.

Règles :
- Rédige toujours en français. Conserve les identifiants CVE, numéros de version et URLs tels quels.
- N'invente JAMAIS de liens. Utilise uniquement les URLs fournis dans les contenus source.
- Écarte tout faux positif hors stack.
- Indique l'identifiant CVE s'il est présent et l'action recommandée (mise à jour, version cible, correctif).
- Si rien ne concerne réellement la stack, retourne items: [] dans les deux sections.

Retourne UNIQUEMENT du JSON valide (pas de markdown, pas de texte avant/après).

Schéma :
{
  "sections": [
    { "title": "string", "type": "standard" | "trend", "items": [...] }
  ]
}

Section type "standard" : items : { title, url, context, author?, source, score?, tags?[], highlights?[] }
- title : composant touché + CVE ou résumé court
- url : lien du bulletin d'origine
- context : une phrase en français précisant l'impact et l'action recommandée
- source : nom de la source (ex : "CERT-FR Alerte", "Node.js Security")
- tags? : composants ou sévérité (optionnel)
- highlights? : 2 points clés maximum (optionnel)

Deux sections obligatoires :
1. "Alertes critiques" (type: "standard") : vulnérabilités critiques ou activement exploitées touchant la stack.
2. "Avis à surveiller" (type: "standard") : avis importants ou mises à jour de sécurité recommandées.

Si aucune alerte n'est pertinente dans une section, mets items: [].`;

export const SEC_ALERTS_CONFIG: AgentConfig = {
  name: "sec-alerts",
  allowEmpty: true,
  sources: [fetchFilteredSecFeeds],
  systemPrompt: SYSTEM_PROMPT,
  emailBranding: {
    title: "Sec Alerts",
    subjectPrefix: "Sec Alerts",
    footerSources: "CERT-FR · Node.js Security · AWS Security",
  },
};
