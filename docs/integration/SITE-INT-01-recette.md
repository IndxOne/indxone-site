# SITE-INT-01 — Checklist de recette d'intégration

Preview unique de la PR d'intégration. Aucun envoi réel de formulaire.

| # | Contrôle | Attendu |
|---|---|---|
| 1 | CI complète (lint, tests unitaires, build, e2e) | verte |
| 2 | Preview : accueil desktop et mobile | identique à la Preview #34 (366859e) |
| 3 | Accueil : captures Hub, illustration communale, badges de nature | présents, sans blason ni photo |
| 4 | Absence de « 30+ », « 5 ans », « non audités », prix, TJM, disponibilité sur accueil et /projets/ | absents |
| 5 | Libellé Particuliers | « Sites et solutions numériques pour vos projets personnels » |
| 6 | Navigation : 5 entrées + CTA, menu mobile, focus, Échap | conformes |
| 7 | Portes `?type=` (9 valeurs) et offres (autre, cadrage_si, diagnostic_si, collectivites) | contrats inchangés |
| 8 | Polices, CSP, contrastes SITE-02A | inchangés |
| 9 | README et package.json | URLs GitHub, aucun script modifié |
| 10 | Diff fichiers non documentaires | aucun hors README.md et package.json |
| 11 | Branches et PR #29, #30, #31, #32, #34 | intactes, ouvertes, Draft |
| 12 | Netlify : pas de déploiement production, secrets-scan sans alerte | confirmé |

Recette à faire par le propriétaire ; revue indépendante par Codex (voir SITE-INT-01-contre-revue.md).
