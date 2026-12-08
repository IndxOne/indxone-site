# SITE-02 — Proposition d'architecture commerciale et d'expérience utilisateur

> **OBSOLÈTE EN PARTIE (SITE-INT-01-DOC, 2026-12-08).** Ce document est une proposition de préparation, antérieure à SITE-02B. Il est conservé comme historique. En cas de contradiction, les décisions de [SITE-02B-ux-proposal.md](SITE-02B-ux-proposal.md), de [SITE-02B-UX-tokens.md](SITE-02B-UX-tokens.md), de [SITE-02B-captures.md](SITE-02B-captures.md) et de SITE-02B-FINAL (PR #34, SHA `366859e`) prévalent. Écarts connus : aucune « preuve chiffrée » affichée (« 30+ projets menés » et « 5 ans de pilotage » retirés) ; aucun bloc « disponibilité », prix ni TJM public sur l'accueil (D7) ; direction artistique claire « Accueil lumineux » définitivement retenue.

Date : 2026-12-07. Statut : **proposition, aucune implémentation**. Base factuelle : SITE-01 ([audit](../gates/SITE-01-audit-report.md), [éléments réutilisables](../gates/SITE-01-reusable-assets.md)).

## 1. Principe

Une marque, un site, deux univers commerciaux. Les noms « Conseil » et « Studio » sont des noms de travail à valider (décision D2).

| | INDXONE Conseil | INDXONE Studio |
|---|---|---|
| Rôle | Activité dominante, porte d'entrée par défaut | Activité complémentaire, accessible dès l'accueil |
| Promesse | Piloter et sécuriser vos projets SI | Concevoir des solutions numériques utiles |
| Offres | Conseil SI, AMOA, Modern Workplace, cadrage, diagnostic SI, DSI partagée | Sites et applications pour entreprises, collectivités, particuliers (ex. site de mariage) |
| Cibles | Dirigeants et DSI de PME | Entreprises, collectivités, particuliers |
| Preuves | Transformation SI en PME industrielle (ERP, CRM, GED, GTA, téléphonie) | Réalisations en ligne (commune, Hub, Family) |
| Produits | Les « Produits » sont des solutions réutilisables intégrées à ces deux univers, pas une troisième activité. |

Règle de hiérarchie : Conseil occupe le premier plan (hero, première section, premier élément de navigation) ; Studio est visible sans défilement sur mobile, mais subordonné.

## 2. Architecture de l'information

URL conservées (aucune perte SEO, aucune redirection nécessaire) : `/`, `/collectivites/`, `/projets/`, `/produits/`, `/votre-idee/`, pages légales. URL nouvelles : `/conseil/`, `/studio/`.

```
/                    Accueil : porte d'entrée vers les deux univers
├── /conseil/        Conseil SI, AMOA, Modern Workplace, diagnostic, DSI partagée
├── /studio/         Solutions numériques : entreprises, collectivités, particuliers
│   └── /collectivites/   (page existante, rattachée à Studio)
├── /projets/        Réalisations (filtre Conseil / Studio)
├── /produits/       Solutions réutilisables
└── /votre-idee/     Parcours guidé (formulaire, contrat inchangé)
```

Navigation principale (5 entrées maximum, une action) :
`Conseil` · `Studio` · `Réalisations` · `Produits` · `À propos` · bouton **Échangeons sur votre projet** (vers `/votre-idee/`).
« Collectivités » quitte le menu principal et devient une carte de Studio, avec lien direct conservé. Le pastille « Nouveau » disparaît.

## 3. Accueil, proposition

Ordre des sections (mobile et desktop), chaque section une idée :
1. **Hero (Conseil)** : titre court, une phrase, un CTA principal « Échangeons sur votre projet », un lien secondaire « Voir les réalisations ». Une seule preuve chiffrée visible. Le bloc « disponibilité » est masqué sur mobile (règle reprise de #10).
2. **Deux univers** : deux cartes côte à côte (desktop) ou empilées (mobile). Conseil en grand, Studio en plus petit. Chaque carte : une phrase, trois puces, un lien.
3. **Par où commencer ?** : quatre portes par besoin, reprises de #10 (`?type=`), regroupées sous Conseil puis Studio.
4. **Preuves sur le terrain** : 3 réalisations vérifiées, sans claim non étayé.
5. **Méthode** : trois étapes (besoin, pilotage, mise en service).
6. **À propos** : portrait, parcours, périmètre.
7. **Contact guidé** : un seul bloc vers `/votre-idee/`.
8. **Produits** : bandeau court, rattaché aux deux univers.

Maquette mobile (390 px) :
```
┌─────────────────────┐
│ indxONE        ☰    │
├─────────────────────┤
│ Conseil · Pilotage  │
│ Vos projets SI,     │
│ bien pilotés.       │
│ [Échangeons →]      │
│ Voir réalisations   │
├─────────────────────┤
│ ┌───────────────┐   │
│ │ Conseil       │   │
│ │ SI · AMOA …   │   │
│ └───────────────┘   │
│ ┌───────────────┐   │
│ │ Studio        │   │
│ │ Sites · Apps  │   │
│ └───────────────┘   │
└─────────────────────┘
```

## 4. Pages Conseil et Studio

**`/conseil/`** : problèmes adressés (système d'information, projets en retard, outils Microsoft 365), offres (Conseil SI, AMOA, Modern Workplace, cadrage, diagnostic SI, DSI partagée), méthode, preuves, un CTA.
**`/studio/`** : trois publics en trois blocs (Entreprises, Collectivités, Particuliers), un exemple concret par bloc (site de commune, outil sur mesure, site de mariage), lien vers `/collectivites/`, un CTA.

Contenu sensible : le Diagnostic SI est cité tel qu'il l'est déjà sur `main`. SITE-02 n'ajoute aucune promesse nouvelle sur le produit Diagnostic SI (décision D5).

## 5. Direction visuelle (Apple, Linear, Papillon)

| Principe | Traduction |
|---|---|
| Retenue (Apple) | Un message par écran, typographie grande, beaucoup d'espace, une seule couleur d'action |
| Précision (Linear) | Bordures fines, ombres douces, grille stable, états de focus nets, alignements stricts |
| Légèreté (Papillon) | Interprétation à confirmer (décision D1) : surfaces claires, accents chaleureux, rythme aérien |
| Mobile-first | Conception à 320 px d'abord, enrichissement à 768 et 1280 px |
| Mouvement | Transitions courtes ; respect de `prefers-reduced-motion` ; aucune dépendance d'animation |

La stack ne change pas : HTML, CSS modulaire, JavaScript léger, Netlify. Pas de framework, pas de script tiers supplémentaire.

## 6. Contrastes et polices

**Contrastes mesurés (WCAG AA, texte normal 4,5 : 1)**

| Élément | Couleur actuelle | Contraste | Proposition | Contraste |
|---|---|---|---|---|
| Texte orange sur ivoire (logo, étiquettes de section) | `#C8603A` | 3,60 | nouveau jeton `--text-accent` `#A94E2B` | 4,91 |
| Texte orange sur blanc | `#C8603A` | 4,05 | `#A94E2B` | 5,51 |
| Texte orange sur pêche | `#C8603A` | 3,27 | `#9F4A28` | 4,87 |
| Prix de service sur fond sombre | `#4A5560` | 2,40 | `#B7C2CA` | 10,06 |
| Badge « EN LIGNE » blanc sur vert | `#4E856B` | 4,29 | vert `#3F7259` | 5,58 |

Les oranges d'origine restent autorisés pour les fonds, bordures et grands titres (texte de 24 px ou plus, ou 18,66 px en gras). Le jeton `--text-accent` sert au texte courant.

**Polices.** Mesure : la feuille Google Fonts bloque le rendu (~800 ms) ; LCP de l'accueil 3,0 s, performance 89. Proposition : auto-héberger Sora (400, 500, 600, 700) et DM Serif Display (romain et italique) en WOFF2 latin ; précharger 2 fichiers ; `font-display: swap` ; police de repli ajustée (`size-adjust`) pour éviter le décalage ; retirer `fonts.googleapis.com` et `fonts.gstatic.com` de `head.html`, `head-simple.html`, `head-simple-en.html` et de la CSP. La CSP se **durcit** : elle ne s'assouplit jamais. Les deux familles sont sous licence SIL OFL, qui autorise l'auto-hébergement ; à confirmer à l'ajout des fichiers.

## 7. Formulaires : contrat conservé

Aucune modification du serveur (`submit-idea.mjs`, `contact-api.mjs`, `forms.mjs`) ni de `docs/submission-contract.md`. Le serveur accepte déjà :
- types de projet : `pilotage`, `besoin`, `solution`, `processus`, `mariage`, `site`, `application`, `activite`, `idee_floue` ;
- intentions d'offre : `autre`, `cadrage_si`, `diagnostic_si`, `collectivites`.

| Porte d'entrée | Univers | `type` | `offre` |
|---|---|---|---|
| Piloter un projet SI | Conseil | `pilotage` | `cadrage_si` |
| Structurer un besoin | Conseil | `besoin` | `diagnostic_si` |
| Automatiser un processus | Conseil | `processus` | `autre` |
| Créer une solution numérique | Studio | `solution` | `autre` |
| Site de commune | Studio | `site` | `collectivites` |
| Site de mariage ou événement | Studio | `mariage` | `autre` |
| Application ou outil sur mesure | Studio | `application` | `autre` |
| Activité professionnelle | Studio | `activite` | `autre` |
| Idée encore floue | Studio | `idee_floue` | `autre` |

Seul le formulaire HTML (`votre-idee/index.html`) et son script client (`js/votre-idee.js`) devront afficher et lire les nouvelles valeurs : aujourd'hui seuls 4 choix sont proposés et `?type=` n'en connaît que 4. C'est un changement d'interface, pas de contrat (décision D3). Aucun envoi réel pendant les tests ; simulation sur la Preview.

## 8. Décisions à prendre (par vous)

| # | Décision | Recommandation |
|---|---|---|
| D1 | Que recouvre « Papillon » : site, marque ou style de référence ? | Fournir un lien ou une capture ; sinon lecture « aérien et chaleureux ». |
| D2 | Noms définitifs « Conseil » / « Studio » | Les garder, avec « INDXONE » en préfixe. |
| D3 | Étendre le formulaire aux 9 types déjà acceptés par le serveur | Oui, sans toucher au contrat. |
| D4 | « Produits » reste au menu principal ou passe sous Studio | Rester au menu, lien depuis les deux univers. |
| D5 | Aucun nouveau texte sur le Diagnostic SI avant levée de G-GO | Conserver la formulation actuelle de `main`. |
| D6 | Prix visibles sur Conseil ou Studio | Pas de TJM ; prix des collectivités conservés tels quels. |
