# SITE-INT-01 — Traçabilité des acquis repris

Branche `integration/site-02ab`, créée à partir de `366859e` (tête de #34, qui contient #32). Base `main` = `c6ddfb9`. Reprise par `git cherry-pick -x` (SHA d'origine consigné dans chaque message). Aucun merge, aucune branche ni PR source modifiée, fermée ou supprimée.

## Lignées

| PR | Branche | Tête | Relation | Traitement |
|---|---|---|---|---|
| #32 | `feat/site-02a-foundations` | 131930c | contenue dans #34 | rien à reprendre |
| #34 | `feat/site-02b-home-navigation` | 366859e | socle de l'intégration | base de la branche |
| #29 | `chore/site-01-baseline-reconciliation` | 166c118 | indépendante de #34 | 7 commits repris |
| #31 | `docs/site-02-preparation` | ad8b2ef | empilée sur #29 | 1 commit propre repris (les 7 autres = #29) |
| #30 | `chore/site-01-gov` | 27bd2ed | lignée indépendante | 5 commits repris |

## Commits repris

| Origine | SHA source | Sujet | SHA intégré | Fichiers |
|---|---|---|---|---|
| #29 | ce751d5 | record baseline and commercial architecture | 777677b | docs/gates/SITE-01-baseline.md |
| #29 | 23a0cf7 | audit report and PR/branch reconciliation matrix | b3c0279 | SITE-01-audit-report.md, SITE-01-reconciliation-matrix.md |
| #29 | 3044119 | add Preview measurements | e1aa171 | SITE-01-audit-report.md |
| #29 | f12403d | final corrections, CI Node 24, GOV plan, reusable assets | 266f5e7 | SITE-01-GOV-plan.md, SITE-01-reusable-assets.md, reuse/*.patch |
| #29 | 678c034 | remove full Netlify site id | 4d099db | docs/gates/* |
| #29 | 3a16d18 | record Netlify secrets-scan incident (A15) | 54e17a9 | docs/gates/* |
| #29 | 166c118 | record main branch protection (A11 lifted) | 3cbf456 | docs/gates/* |
| #31 | ad8b2ef | UX proposal, functional lots and acceptance criteria | 9ef0ad6 | docs/site-02/SITE-02-ux-proposal.md, SITE-02-lots-and-acceptance.md |
| #30 | f721c65 | align README.md with GitHub source | c183c0e | README.md |
| #30 | bb5768c | align package.json with GitHub source | 5327e38 | package.json (URLs `repository` et `bugs` uniquement) |
| #30 | 0509bde | align docs/gates/SITE-001.md | 0ec53c4 | note d'obsolescence GitLab |
| #30 | 18db730 | align SPEC-conformite-amelioration.md | 6667530 | ligne REF-04 (CI GitHub Actions) |
| #30 | 27bd2ed | align SEO-002A.md | 4946363 | note d'obsolescence GitLab |

## Contrôles

- Conflits : aucun (fichiers de #29/#30/#31 disjoints de ceux de #32/#34).
- Doublons : aucun chemin déjà présent. `docs/site-02/SITE-02-ux-proposal.md` (préparation) coexiste avec `SITE-02B-ux-proposal.md` (proposition 02B acceptée) ; la seconde prime, la première reste historique.
- Régressions : aucun fichier source, test, CSS, image ni configuration modifié. Seuls changent README.md et package.json (texte et URL, aucun script ni dépendance), plus des documents.
- Écart notable : #30 et #31 ne portent aucune évolution fonctionnelle. L'intégration est donc fonctionnellement identique à `366859e`.
- Hors périmètre : #10, #14, #15, #20 (voir matrice SITE-01) non repris.
