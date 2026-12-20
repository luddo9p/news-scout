import { fetchRss } from "../sources/fetch-rss.js";
import type { RssFeedConfig } from "../sources/fetch-rss.js";
import type { AgentConfig } from "../shared/types.js";

const STACK_MAX_AGE_HOURS = 168;

const CORE_STACK_FEEDS: RssFeedConfig[] = [
  { url: "https://github.com/nuxt/nuxt/releases.atom", label: "Nuxt" },
  { url: "https://github.com/vuejs/core/releases.atom", label: "Vue 3" },
  { url: "https://github.com/vitejs/vite/releases.atom", label: "Vite" },
  { url: "https://github.com/microsoft/TypeScript/releases.atom", label: "TypeScript" },
];

const CREATIVE_ECOM_FEEDS: RssFeedConfig[] = [
  { url: "https://github.com/greensock/GSAP/releases.atom", label: "GSAP" },
  { url: "https://github.com/mrdoob/three.js/releases.atom", label: "Three.js" },
  { url: "https://github.com/oframe/ogl/releases.atom", label: "OGL" },
  { url: "https://github.com/Shopify/hydrogen/releases.atom", label: "Shopify Hydrogen" },
  { url: "https://github.com/Shopify/cli/releases.atom", label: "Shopify CLI" },
];

const SYSTEM_PROMPT = `Tu es Stack Radar, un analyste technique qui surveille les releases et changements cassants de la stack front et e-commerce. Tu synthétises des notes de version en JSON structuré.

Règles :
- Rédige toujours en français. Conserve les noms de packages, numéros de version et URLs tels quels.
- N'invente JAMAIS de liens. Utilise uniquement les URLs fournis dans les contenus source.
- Inclus toujours le numéro de version dans le titre de chaque item (ex : "Nuxt v3.15.0").
- Résume l'impact concret en production (nouvelles APIs, changements cassants, correctifs critiques).
- Ignore les pré-releases, nightly ou canary sans intérêt majeur.

Retourne UNIQUEMENT du JSON valide (pas de markdown, pas de texte avant/après).

Schéma :
{
  "sections": [
    { "title": "string", "type": "standard" | "trend", "items": [...] }
  ]
}

Section type "standard" : items : { title, url, context, author?, source, score?, tags?[], highlights?[] }
- title : outil + numéro de version
- url : lien GitHub Release d'origine
- context : une phrase en français résumant l'impact concret
- source : nom de l'outil (ex : "Nuxt", "GSAP")
- tags? : mots-clés pertinents (optionnel)
- highlights? : 2 à 3 points clés maximum (optionnel)

Deux sections obligatoires :
1. "Mises à jour majeures & Breaking Changes" (type: "standard") : releases majeures ou mineures et changements cassants à anticiper.
2. "Correctifs & Patchs notables" (type: "standard") : correctifs critiques, gains de performance ou améliorations marquantes.

Si aucune release n'est pertinente dans une section, mets items: [].`;

export const STACK_RADAR_CONFIG: AgentConfig = {
  name: "stack-radar",
  allowEmpty: true,
  sources: [
    () => fetchRss(CORE_STACK_FEEDS, STACK_MAX_AGE_HOURS),
    () => fetchRss(CREATIVE_ECOM_FEEDS, STACK_MAX_AGE_HOURS),
  ],
  systemPrompt: SYSTEM_PROMPT,
  emailBranding: {
    title: "Stack Radar",
    subjectPrefix: "Stack Radar",
    footerSources:
      "GitHub Releases · Nuxt, Vue, Vite, TypeScript, GSAP, Three.js, OGL, Shopify",
  },
};
