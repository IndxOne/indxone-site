# SITE-01 — Matrice de réconciliation PR et branches

Date : 2026-12-07. Référence : `main` = `c6ddfb9` (production Netlify `indxone`, même SHA).
Méthode : comparaison `main...branche` (API GitHub), puis, pour chaque fichier touché, comparaison du blob de la branche avec celui de `main` (identique / différent / absent), puis présence des lignes ajoutées dans `main`. Aucune PR fusionnée, fermée ni supprimée.

## 1. PR ouvertes

| PR | Branche | Avance / retard | Fichiers | Lignes ajoutées déjà dans main | Verdict | Résidu et recommandation |
|---|---|---|---|---|---|---|
| #10 (non brouillon, `dirty`) | `release/site-tjm-500-preview` | 20 / 89 | 47 (+4514 −5927) | 1889/1915 (99 %, borne optimiste) | Obsolète comme PR ; **gisement à conserver** | 26 lignes absentes de main, vérifiées une à une : réécriture de l'accueil (hiérarchie « Par où commencer ? » à 4 entrées avec paramètre `?type=` lu par `votre-idee.js`, cartes de services, « Kit de lancement », approche, À propos, bascule FAQ, règles de hero mobile, champ « Pour quand ? »), plus 2 assertions SEO sur des offres 1490/3490/6490 €. Les lignes tarifaires et d'offre ne sont pas à reprendre sans décision de prix. Le reste est réutilisable pour SITE-02 : voir [SITE-01-reusable-assets.md](SITE-01-reusable-assets.md) et `reuse/PR10-residual-home-entry.patch`. |
| #13 (brouillon, `clean`) | `brand/brand-01-foundation` | 5 / 86 | 5 | 5 fichiers sur 5 identiques à main | Entièrement intégrée | Fermer sans reprise. |
| #14 (brouillon, `unstable`) | `content/vitrine-realisations-oct2026` | 2 / 86 | 2 | 6/8 (75 %) | Résidu de 2 lignes | `index.html` ajoute deux cartes : « INDXONE Family » et « Diagnostic SI PME ». La seconde touche le produit Diagnostic SI et dit « pilote encadré en préparation » : à ne pas reprendre en l'état (NO-GO données/prospection Diagnostic SI). Fermer, rédiger plus tard si besoin dans SITE-02. |
| #15 (brouillon, `dirty`) | `brand/brand-01-v2-site-icons` | 9 / 86 | 18 | 202/207 (98 %) | Quasi intégrée | Écarts : 1 ligne `tests/e2e/brand.spec.js`, 4 lignes `tests/unit/build.test.js`. Vérifier si ces tests existent sous une autre forme dans main, sinon reprise ciblée. Fermer ensuite. |
| #20 (brouillon, `dirty`) | `fix/site-responsive-spacing-20261029` | 8 / 14 | 5 (+270 −1) | 113/192 (59 %) | Résidu réutilisable | À reprendre : `tests/e2e/layout-gaps.spec.js` (absent de main, 61 lignes, 5 largeurs 320 à 1440, aucun envoi réel) ; règle `.projets-hero .hero-stats-compact` à 2 colonnes (`projets.css`) ; remplacement du style en ligne par `.demo-meta` dans `collectivites/index.html`. Le reste (`collectivites.css`, `navigation-v2.spec.js`) est déjà dans main à 90 % et plus. Candidat prioritaire pour SITE-02/SITE-03 (tests de non-régression responsive). Archivé dans `reuse/PR20-responsive-spacing.patch` ; voir [SITE-01-reusable-assets.md](SITE-01-reusable-assets.md). |

## 2. Branches sans PR

| Branche | Avance / retard | Verdict | Détail |
|---|---|---|---|
| `integration/site-v2-brand-realizations-20261029` | 0 / 6 | Sans contenu propre | Entièrement contenue dans main. Supprimable après validation humaine. |
| `feat/site-offres-portfolio-v2-preview` | 0 / 44 | Sans contenu propre | Idem. |
| `release/site-tjm-500-main` | 0 / 87 | Sans contenu propre | Idem. |
| `release/site-v2-s10-preview-20261029` | 0 / 6 | Sans contenu propre | Idem. |
| `feat/method09-conseil-diagnostic-20261101` | 4 / 4 | Quasi intégrée (36/38 lignes) | 2 lignes de `index.html` restantes : vérifier qu'elles ne mentionnent pas le Diagnostic SI avant toute reprise. |
| `feat/method10-qualification-20261101` | 6 / 3 | Intégrée (23/23 lignes) | Fichiers « différents » = évolutions ultérieures de main. Supprimable après validation. |
| `feat/method12-qualification-b2b` | 4 / 2 | Quasi intégrée (11/12) | 1 ligne `submit-idea.mjs` à contrôler. |
| `fix/method12-contact-role-mapping` | 1 / 1 | Intégrée | `submit-idea.mjs` identique à main. |
| `ux/premium-site-preview` | 19 / 89 | Ancêtre de #10 | Sa tête `28f25a7` diffère de celle de #10 (`1a6cecb`) : elle est 0 en avance et 1 en retard sur `release/site-tjm-500-preview`, donc contenue dans #10. Même statistique de diff, même verdict. |

## 3. Éléments réutilisables à conserver (actifs techniques, graphiques, fonctionnels)

- Tests de mise en page `layout-gaps.spec.js` (PR #20) : garde-fou responsive.
- Fondation graphique : `brand/tokens.css`, monogramme, favicons, manifest (déjà dans main via #13/#15).
- Schéma de formulaires partagé `netlify/functions/_shared/forms.mjs` et contrat `docs/submission-contract.md` (déjà dans main).
- Workflows CI `preview-checks.yml` (déjà dans main).

## 4. Limites de la méthode

- La méthode compare des **ensembles de lignes normalisées** (espaces retirés, lignes de 3 caractères ou moins ignorées). Elle ne tient compte ni de l'ordre, ni de la multiplicité, ni des **suppressions**. Une ligne générique répétée dans `main` peut produire un faux « présent ». Les pourcentages (99 %, 98 %, 95 %) sont des **bornes optimistes**, pas des preuves d'équivalence.
- Les fichiers « différents » peuvent l'être pour des raisons postérieures à la branche. La présence d'une ligne dans `main` ne prouve pas l'équivalence fonctionnelle.
- Les fichiers supprimés ou renommés de #10 (`netlify/functions/contact-api.js`, `submit-idea.js`, `vitest.config.js` renommé en `.mjs`) sont hors statistique ; leurs équivalents `.mjs` existent dans `main`.
- Seules les 100 premières entrées de chaque comparaison sont lues : aucune comparaison n'a dépassé 47 fichiers.
- Le clone est superficiel : le graphe d'historique complet n'a pas été parcouru. Les têtes de branche ont été vérifiées par l'API.
- Chaque verdict « intégrée » ou « supprimable » reste une **recommandation soumise à validation humaine**. Avant toute suppression, archiver la tête de branche (voir [SITE-01-GOV-plan.md](SITE-01-GOV-plan.md) §5).
