# SITE-02A — Jetons graphiques, polices, contrastes

Référence design : Apple, Linear, Papillon (https://papillon.bzh/fr/ : sobriété textuelle, hiérarchie forte, glass discret, peu de cartes). Marques : **INDXONE Conseil** / **INDXONE Studio** (D1).

## Jetons (`css/variables.css`)
| Jeton | Valeur | Usage | Contraste |
|---|---|---|---|
| `--text-accent` | `#A24A27` | texte accent sur clair (labels, logo, liens actifs) | 5,28 sur bone · 5,92 blanc · 4,78 pêche |
| `--green` (modifié) | `#3F7259` | texte/badge vert | 4,97 bone · 5,58 blanc (blanc dessus 5,58) |
| `--text-on-dark` | `#B7C2CA` | texte secondaire sur `--ink` | 10,06 |
| `--glass-bg/-blur/-border` | `rgba(247,241,232,.94)` / 14px | nav glass | repli opaque sans `backdrop-filter` ; `prefers-reduced-transparency` → opaque |
| `--focus-ring`, `--ease-out`, `--duration-*`, `--container-max` | — | à réutiliser en 02B+ | — |
`--gold` (#C8603A) reste pour fonds, bordures et texte sur sombre ; `--brand-terracotta` (logo) inchangé.

## Contrastes corrigés (échecs Lighthouse baseline → 0)
`.nav-logo span`, `.section-label`, `.hero-label`, `.project-kicker`, `.step-day`, `.pb.gold`, lien de nav actif, `.approach-step-index`, `.demo-badge`, `.pcta` vert, `.pb.green`, `.service-price` (carte sombre).

## Polices
Auto-hébergées (`fonts/`, OFL 1.1, voir `fonts/README.md`), ≈ 83 Ko, `font-display: swap`, preload Sora + DM Serif 400, cache `immutable`. Google Fonts supprimé des 7 sources ; CSP : `font-src 'self'`, `style-src 'self' 'unsafe-inline'`. `Ÿ` absent du sous-ensemble latin (repli système, non utilisé sur le site).

## Hors périmètre 02A
Structure éditoriale de l'accueil, formulaire (9 types), pages Conseil/Studio : lots 02B+. Contrats de formulaire inchangés.
