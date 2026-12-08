# SITE-02A — Mesures Lighthouse (mobile, 3 runs, Lighthouse 12.6.1)

Baseline = production (main c6ddfb9) ; Preview = PR #32, commit 4db0d6a. Format : perf / a11y / bonnes pratiques / SEO, médiane LCP, CLS.

| Page | Baseline | Preview 4db0d6a | LCP base → prev | Poids base → prev |
|---|---|---|---|---|
| Accueil | 89-90 / 95 / 100 / 100 | 99-100 / **100** / 93* / 66* | 3,0 s → 2,0 s | 78 → 85 Ko |
| Collectivités | 98-99 / 95 / 100 / 100 | 100 / **100** / 93* / 66* | 1,7 s → 1,5 s | 78 → 86 Ko |
| Projets | 100 / 95 / 100 / 100 | 100 / 95** / 93* / 66* | 1,0 s → 1,2 s | 24 → 108 Ko |
| Produits | 91-92 / 95 / 100 / 100 | 100 / 95** / 93* / 66* | 2,7 s → 1,5 s | 91 → 106 Ko |
| Votre idée | 92-93 / 96 / 100 / 100 | 100 / **100** / 93* / 66* | 2,7 s → 1,5 s | 80 → 88 Ko |

CLS 0 partout (un run isolé à 0,001–0,017, bruit). Transfert accueil 85 Ko ≤ 400 Ko ; polices ≈ 83 Ko ≤ 120 Ko.

\* Artefacts propres aux Deploy Previews Netlify : `is-crawlable` (noindex automatique) et erreur console « Framing app.netlify.com » (barre Netlify, CSP `default-src 'self'`). Aucune erreur CSP provenant du site. À re-mesurer en production après fusion.
\*\* Cause : `.project-kicker` / `.section-label` en `--text-accent` sur fond sombre. **Corrigé** dans le commit suivant (accent clair sur fond sombre) ; contrôle local : a11y 100 sur /projets/ et /produits/.

Gain performance : suppression des requêtes Google Fonts (2 origines, CSS bloquant) → LCP accueil −1 s, perf accueil ≈ +10 pts.

## Vérifications Preview
`/fonts/*.woff2` : 200, `font/woff2`, `cache-control: immutable` ; CSP `font-src 'self'` ; `document.fonts.check` Sora et DM Serif = vrai sur 5 pages ; aucune requête externe hors Plausible.
