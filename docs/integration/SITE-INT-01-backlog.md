# SITE-INT-01 — Backlog issu de la contre-revue

| Réf. | Niveau | Sujet | Lot cible | Condition |
|---|---|---|---|---|
| R3 | P3 | Harmoniser le pied de page sur `--wrap-max` | SITE-02G | Inscrit dans `docs/site-02/SITE-02-lots-and-acceptance.md` (critères 02G) |
| R4 | P3 | Supprimer de façon maîtrisée la règle globale `body { overflow-x: hidden }` (`css/base.css`, ligne 49) | Lot dédié, après SITE-02G | Voir étapes ci-dessous |
| R5 | P3 | Vérifier en recette mobile les liens de contact compacts | SITE-02G | Recette humaine |

## R4 — suppression maîtrisée de `overflow-x: hidden`
La règle peut masquer tout débordement futur. Étapes, dans l'ordre :
1. Étendre les tests géométriques de `tests/e2e/site-int-01-layout.spec.js` à toutes les pages de `sitemap.xml` et aux 6 largeurs 320, 375, 390, 768, 1280, 1440 px, avec neutralisation de la règle (`html, body { overflow-x: visible !important }`).
2. Corriger les débordements révélés, un par un, sans masquage.
3. Retirer la règle, rejouer la suite complète et une recette mobile et desktop.
Interdit : remplacer la règle par un autre masquage (`overflow: clip`, `contain`) sans justification mesurée.
