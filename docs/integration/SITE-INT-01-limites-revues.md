# SITE-INT-01 — Limites respectives des revues

Date : 2026-12-08. SHA revu : `fd4896e`. Les deux revues sont complémentaires ; aucune ne remplace la recette humaine du propriétaire.

## Revue Claude (session auteure de la consolidation et du correctif)
- **Faite** : fidélité des 13 reprises (`git patch-id`), périmètre du diff, absence de secrets dans les documents ajoutés, mesures de géométrie sur 13 largeurs et 5 pages, présence des chaînes commerciales interdites dans le build, régression des 25 tests géométriques sur l'ancien CSS. Rapport : PR #35, commentaire 7513929606.
- **Limites** : indépendance partielle (même session que l'auteur du correctif, mêmes hypothèses de lecture) ; build local, pas de relecture du rendu visuel par un tiers ; la configuration Netlify de production n'a pas été relue ; l'exécution des commandes dépend de l'environnement de cette session.

## Revue ChatGPT (recette et contrôles GitHub)
- **Faite** (d'après les commentaires consignés sur la PR #35) : consignation des recettes humaines, contrôle des SHA et de l'état de la CI, rappel des garde-fous (aucun merge, aucune publication).
- **Limites** : lecture des états GitHub (statuts, commentaires, liens) ; pas d'exécution locale des tests ni de mesure de géométrie rapportée ; un contrôle a été fait pendant que la CI était encore `in_progress` (commentaire de recette SITE-INT-01-FIX) et ne vaut pas CI finale. La CI finale verte sur `fd4896e` a été constatée séparément.
- **À compléter** par le réviseur : toute vérification non listée ici.

## Non couvert par aucune des deux revues
Rendu sur appareils réels, Lighthouse de la PR d'intégration, relecture éditoriale de `docs/gates/*` repris de #29, configuration de production Netlify.
