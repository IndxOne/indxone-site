# SITE-02F — SEO et analytique : checklist de recette

Issue #42. Base 324e248. Aucun merge, production, envoi réel, configuration externe ni démarrage de SITE-02G.

## Audit des pages construites (10 indexables, 2 non indexées)
| Constat avant | Correctif |
|---|---|
| Open Graph absent : `/projets/`, `/accessibilite/`, `/votre-idee/` | Open Graph et Twitter complets |
| Twitter absent : accueil, conseil, studio, produits | Ajouté |
| `/produits/` : pas d'image OG, pas de JSON-LD, pas de hreflang, pas de mesure | Ajoutés (CollectionPage) |
| `twitter:card` en grande image et dimensions 1200×630 déclarées alors que `icon-ix.png` mesure 512×512 | Carte `summary`, dimensions fausses retirées |
| Titres hétérogènes (`X | INDXONE`, `Produits INDXONE — …`) | Convention `INDXONE — sujet` |
| `og:title` de `/collectivites/` différent du titre | Aligné |
| JSON-LD : `&amp;` littéral dans les données, `WebSite` sur plusieurs pages | Corrigé ; `WebPage` / `ContactPage` / `CollectionPage` selon la page |
| Accueil : `WebSite` sans éditeur | Éditeur `Organization` ajouté (faits publics du pied de page) |
| `/collectivites/` : Service sans URL | URL ajoutée ; offres inchangées (1 490 € / 3 490 € déjà publiés) |
| Aucune note, avis, client ni récompense | Vérifié par test, aucune ajoutée |

## Sitemap, robots, redirections
- Sitemap : 10 URLs = pages indexables ; `/merci/` et `/404` absents et `noindex`.
- `lastmod` = date du dernier changement de contenu de la page (dernier commit du fichier source hors métadonnées seules) : pages légales 2026-10-28, produits 2026-12-07, autres 2026-12-08.
- robots.txt : retrait de `Disallow: /*.html?` (sans objet, pages sans extension ; bloquer ces URLs masquerait leurs redirections et canoniques). Conservé : `/*.json$`, `.php`, `.sh`, `.yml`, `.yaml` et chemins techniques, présentés comme précaution et non comme contrôle d'accès.
- Redirections : `_redirects` inchangé.

## Checklist (propriétaire)
- [ ] Partage d'une page (aperçu OG) : titre et description cohérents
- [ ] Source de `/produits/` : JSON-LD, hreflang, Open Graph présents
- [ ] `/robots.txt` et `/sitemap.xml` : contenu conforme à la section ci-dessus
- [ ] Preview : `/conseil` et `/studio` redirigent vers la version avec `/`
- [ ] Aucun événement envoyé depuis la Preview (onglet Réseau : pas d'appel `plausible.io/api/event` pour CTA ni parcours)
- [ ] Prérequis Plausible (objectifs) : voir `SITE-02F-analytics-events.md`, non réalisés ici

## Preuves automatiques
`tests/unit/seo-02f.test.js` (métadonnées, unicité, JSON-LD, robots, mesure unique, CSP) ; `tests/unit/analytics-02f.test.js` (8 : hôtes, listes fermées, absence de données personnelles, simulation exclue, redirection non bloquée) ; `tests/e2e/site-02f-seo-analytics.spec.js`. Suite : 145 unitaires, 266 e2e.

## Limites
Lighthouse et contre-revue : SITE-02G. Indexation en production à contrôler en 02G. Rapports Plausible non vérifiables avant création des objectifs.
