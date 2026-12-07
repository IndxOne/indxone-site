# SITE-01 — Éléments réutilisables des PR #10 et #20

Date : 2026-12-07. Base : `main` = `c6ddfb9`. Rien n'est appliqué ici : ce document conserve ce qui vaut d'être repris avant toute fermeture ou suppression de branche.

Têtes de branche à archiver (immuables) :

| PR | Branche | SHA |
|---|---|---|
| #10 | `release/site-tjm-500-preview` | `1a6cecb187b1172ea14633f73cc53aa1709bbb49` |
| #10 (ancêtre) | `ux/premium-site-preview` | `28f25a7711fbc1007c4ae6456bb5e3d91d2f6556` |
| #20 | `fix/site-responsive-spacing-20261029` | `f38e92bf4f5819b9d04ac9b07c43b01890c65aee` |

Copies de référence (diffs complets des fichiers concernés, non appliquées) : [`reuse/PR20-responsive-spacing.patch`](reuse/PR20-responsive-spacing.patch), [`reuse/PR10-residual-home-entry.patch`](reuse/PR10-residual-home-entry.patch).

## PR #20 — garde-fou responsive

| Élément | Fichier | État dans main | Reprise |
|---|---|---|---|
| Tests de mise en page aux largeurs 320, 375, 390, 1280, 1440 (écart entre statistiques et CTA, hauteur du hero, colonnes, absence de débordement), sans envoi réel | `tests/e2e/layout-gaps.spec.js` (61 lignes) | absent | **À reprendre** en premier : c'est un test de non-régression pour SITE-02. À adapter aux sélecteurs actuels (`.hero-collectivites`, `.hero-stats`, `.hero-actions`). |
| Hero projets à 2 colonnes (deux indicateurs, non trois) | `css/pages/projets.css` (+12 lignes) | absent | À reprendre, à vérifier visuellement avant. |
| Classe `.demo-meta` à la place d'un style en ligne | `collectivites/index.html`, `css/pages/collectivites.css` | CSS déjà en grande partie dans main (66/76) ; HTML absent | À reprendre ; supprime un style en ligne qui contourne la CSP `style-src`. |
| Ajustements de `navigation-v2.spec.js` | `tests/e2e/navigation-v2.spec.js` | 46/47 lignes déjà dans main | Rien à reprendre. |

## PR #10 — gisement d'accueil et d'orientation

Obsolète comme PR (20 commits, base à 89 commits de retard), mais 26 lignes absentes de main ne sont pas triviales. Classement :

| Élément | Où | Lien avec l'orientation Conseil / Studio | Reprise |
|---|---|---|---|
| Hiérarchie « Par où commencer ? », 4 façons de démarrer, entrées `?type=…` vers `/votre-idee` | `index.html`, `js/votre-idee.js` (lecture du paramètre `type`) | Forte : porte d'entrée par besoin, utile aux deux univers | **Réutilisable** en SITE-02 après réécriture du texte. |
| Règles de hero mobile (message, CTA, une preuve ; masquer `.hero-sub`, `.dispo-card`) | `css/pages/home.css` | Moyenne | Réutilisable, à tester aux 4 largeurs. |
| Bloc À propos, bloc « Sur le terrain », étapes d'approche (01 à 03) | `index.html` | Moyenne | Réutilisable, texte à valider. |
| Bascule FAQ (`.faq-item.open`) | `js/main.js` | Faible | À reprendre uniquement si la FAQ revient. |
| Question « Pour quand ? » (`idea-start`) et valeurs de délai | `votre-idee/index.html`, `netlify/functions/submit-idea.mjs` | Moyenne | Touche au contrat de formulaire : à examiner avec `docs/submission-contract.md`. |
| Offres 1490 / 3490 / 6490 € dans les assertions SEO, carte « Kit de lancement », « Offre structurée » | `tests/e2e/seo.spec.js`, `tests/unit/seo.test.js`, `index.html` | Liées à la direction tarifaire écartée | **Ne pas reprendre** sans décision de prix. |
| `HTML_DIRS` complété dans `scripts/build.js` | `scripts/build.js` | Faible | Vérifier d'abord que `main` ne couvre pas déjà ces dossiers. |

## Éléments déjà dans main (rien à conserver)

Fondation graphique (`brand/`, `css/variables.css`), favicons et manifest (#13, #15), workflow `preview-checks.yml`, schéma de formulaires partagé, tests unitaires `submit-idea`, `idea-client`, `main` (#10 et #15 à 98–99 %).

## Hors périmètre

Le texte « Diagnostic SI PME » de la PR #14 touche au produit Diagnostic SI : il n'est pas conservé ici. Voir la matrice.
