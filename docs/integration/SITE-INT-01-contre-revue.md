# SITE-INT-01 — Dossier de contre-revue indépendante (Codex)

## Objet
Vérifier que `integration/site-02ab` = `366859e` (SITE-02A + SITE-02B validés) + reprise documentaire et de gouvernance de #29, #31, #30, sans effet fonctionnel ni graphique.

## Faits à contrôler
1. `git diff 366859e..integration/site-02ab --name-only` ne liste que `README.md`, `package.json` et des fichiers sous `docs/`.
2. `git diff 366859e..integration/site-02ab -- package.json` : uniquement `repository.url` et `bugs.url` (GitLab vers GitHub).
3. Chaque commit repris porte `(cherry picked from commit <SHA>)` : comparer `git show <SHA source>` et le commit intégré (`git range-diff`).
4. `git merge-base --is-ancestor 366859e integration/site-02ab` vrai ; aucune branche source modifiée (têtes : #29 166c118, #30 27bd2ed, #31 ad8b2ef, #32 131930c, #34 366859e).
5. Contenu des documents repris : pas d'identifiant Netlify complet (incident A15), pas de secret, pas de donnée Diagnostic SI.
6. README : cohérent avec l'état réel (GitHub `main` source de déploiement, Deploy Previews, GitLab historique).
7. Dérive documentaire : `SITE-02-ux-proposal.md` et `SITE-02-lots-and-acceptance.md` sont antérieurs à SITE-02B ; vérifier qu'aucune décision y contredit D7 (pas de prix, TJM ni disponibilité publics sur l'accueil).

## Points d'attention
- `docs/gates/reuse/*.patch` : gisement archivé, non appliqué.
- Les lots 02C à 02G ne sont pas démarrés.
- Preview unique : celle de cette PR d'intégration.

## Verdicts attendus
GO / GO sous réserve / NO-GO par point, avec SHA contrôlé.
