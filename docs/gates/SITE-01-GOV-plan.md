# SITE-01-GOV — GitHub source unique de vérité et de déploiement

Date : 2026-12-07. Lot distinct, **préparé et non appliqué**. Il ne modifie aucun paramètre de sécurité, ne supprime rien, ne fusionne rien. Chaque étape est exécutée par une personne autorisée, dans l'ordre.

Décision d'architecture : GitHub `IndxOne/indxone-site` est la seule source de vérité du code et du déploiement. GitLab n'est plus une source active du site.

## 1. Preuves à l'appui

- Netlify (site `indxone`, identifiant commençant par `541e0fea`, relevé via l'API Netlify) : fournisseur `github`, dépôt `IndxOne/indxone-site`, branche `main`, commande `npm run build:all`, aucune clé de déploiement. Déploiement publié : `c6ddfb9`.
- Les 89 derniers déploiements de la fenêtre lue (du 2026-10-07 au 2026-12-07), production comprise (9), portent tous un lien de commit GitHub. Aucun ne pointe vers GitLab.
- Les 8 derniers commits de `main` sont des fusions ou commits GitHub (#18, #19, #26, #28).

## 2. Vérification côté GitLab (préalable, action humaine)

Je n'ai pas pu lire le dépôt GitLab (404 depuis cet environnement). Avant d'archiver :

1. Ouvrir `gitlab.com/indxone-group/indxone-site` > Réglages > Dépôt > **Miroirs de dépôts**. Noter tout miroir « Pousser » vers GitHub ; s'il existe, le **désactiver** avant la protection de `main`, sinon il peut tenter d'écraser `main`.
2. Comparer les branches : `git clone https://gitlab.com/indxone-group/indxone-site.git gl && cd gl && git remote add gh https://github.com/IndxOne/indxone-site.git && git fetch gh && git log --oneline --all ^gh/main | head -50` (liste les commits GitLab absents de `gh/main`, toutes branches confondues).
3. Pour chaque commit non repris : le reprendre par PR GitHub ou le consigner comme abandonné.
4. Réglages > Intégrations / Webhooks : lister les hooks vers Netlify ; ils doivent être retirés (étape 6).

## 3. Alignement documentaire (à faire dans une PR dédiée après §2)

| Fichier | Modification |
|---|---|
| `README.md` ligne 3 | « … Publication Netlify depuis `dist/`. Source unique : GitHub `IndxOne/indxone-site`, branche `main` ; chaque PR produit un Deploy Preview. » |
| `README.md` ligne 38 | « Validation : voir [docs/gates/SITE-001.md](docs/gates/SITE-001.md) (historique, procédure GitLab abandonnée). » |
| `package.json` `repository.url` | `https://github.com/IndxOne/indxone-site.git` |
| `package.json` `bugs.url` | `https://github.com/IndxOne/indxone-site/issues` |
| `.gitlab-ci.yml` | Supprimer (`git rm`) dans cette PR, après confirmation de §2. Le workflow GitHub `Site checks` fait déjà lint, tests unitaires, build et tests navigateur. |
| `docs/gates/SITE-001.md` | Ne pas réécrire l'historique : ajouter en tête « Obsolète depuis le 2026-10-07 : la procédure d'import côté GitLab n'est plus nécessaire ; Netlify déploie depuis GitHub. » |
| `docs/SPEC-conformite-amelioration.md` lignes 61 et 303 | Remplacer « CI GitLab » par « CI GitHub Actions » et supprimer « sur chaque MR ». |
| `docs/audits/SEO-002A.md` lignes 73, 104, 114 | Ajouter une note « situation de l'époque, remplacée par SITE-01-GOV », sans toucher au constat. |

Contrôle après modification : `npm run lint && npm run test:unit && npm run build` et `grep -rn -i gitlab . --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.git` ne doit ressortir que des notes d'historique.

Note : `package.json` est un fichier d'exécution. La PR d'alignement relève donc d'une autorisation distincte de la PR documentaire #29.

## 4. Protection de `main` (action humaine, droit d'administration du dépôt)

État mesuré avant intervention : `protected = false`. **Appliquée le 2026-12-07 par le propriétaire avec la commande ci-dessous (voie protection classique, pas ruleset) ; relue par l'API : `protected = true`, contrôle `checks` (application `15368`), `strict`, 0 approbation, force push et suppression interdits, résolution des conversations requise, `enforce_admins` à `false`.** La vérification par `rules/branches/main` renvoie `[]` : normal, cet endpoint ne liste que les rulesets.

Pré-requis : le nom du contrôle est celui du job du workflow `Site checks` : **`checks`** (confirmé par l'API des check-runs, application `github-actions`, id d'application `15368`). Le workflow se déclenche sur `pull_request` et sur `push` vers `main`, donc le contrôle est publié sur chaque PR.

Commande (gh CLI authentifié avec droit d'administration ; non exécutée) :

```bash
gh api -X PUT repos/IndxOne/indxone-site/branches/main/protection --input - <<'JSON'
{
  "required_status_checks": {
    "strict": true,
    "checks": [{ "context": "checks", "app_id": 15368 }]
  },
  "enforce_admins": false,
  "required_pull_request_reviews": {
    "required_approving_review_count": 0,
    "dismiss_stale_reviews": true
  },
  "restrictions": null,
  "required_conversation_resolution": true,
  "allow_force_pushes": false,
  "allow_deletions": false
}
JSON
```

Choix :
- `required_approving_review_count: 0` : PR obligatoire sans approbation humaine requise (un seul mainteneur). Passer à `1` dès qu'une seconde personne a accès.
- `enforce_admins: false` : l'administrateur peut contourner en cas d'urgence. Passer à `true` pour une protection stricte.
- `strict: true` : la branche de la PR doit être à jour avec `main` avant fusion.
- Le contrôle Netlify (« Deploy Preview ») n'est pas imposé : un aperçu en échec ne doit pas empêcher un correctif documentaire.

Vérification :

```bash
gh api repos/IndxOne/indxone-site/branches/main --jq '.protected'
gh api repos/IndxOne/indxone-site/branches/main/protection --jq '{checks: .required_status_checks.checks, pr: .required_pull_request_reviews.required_approving_review_count, force: .allow_force_pushes.enabled}'
```

Résultat attendu : `true`, `checks` contenant `checks`, `force` à `false`. Test de non-régression : un `git push origin main` direct doit être refusé.

Retour arrière : `gh api -X DELETE repos/IndxOne/indxone-site/branches/main/protection`.

Interface équivalente : Settings > Branches > Add branch ruleset > cible `main` > « Require a pull request before merging » > « Require status checks to pass » > ajouter `checks` > « Block force pushes ».

## 5. Archivage avant toute suppression de branche (action humaine)

Aucune suppression n'est faite par ce lot. Avant de supprimer une branche listée dans la matrice, créer un tag d'archive :

```bash
git fetch origin release/site-tjm-500-preview fix/site-responsive-spacing-20261029
git tag archive/site-pr10-1a6cecb 1a6cecb187b1172ea14633f73cc53aa1709bbb49
git tag archive/site-pr20-f38e92b f38e92bf4f5819b9d04ac9b07c43b01890c65aee
git push origin archive/site-pr10-1a6cecb archive/site-pr20-f38e92b
```

Les copies de `docs/gates/reuse/` restent la référence de lecture même sans les tags.

## 6. Netlify et GitLab (action humaine)

1. Netlify > Site `indxone` > Build & deploy > vérifier que le dépôt lié est GitHub (déjà le cas) et qu'aucun hook de build GitLab ne subsiste.
2. GitLab : retirer les webhooks vers Netlify, puis archiver le projet (lecture seule). Ne pas le supprimer avant la fin de §2.
3. Site `cv-indxone` : source GitLab légitime, hors périmètre.

## 7. Ordre d'exécution recommandé

1. §2 (lecture GitLab), 2. §4 (protection), 3. §3 (PR d'alignement), 4. §5 (tags), 5. §6 (archivage GitLab).

## 8. Blocages résiduels

- Lecture GitLab : droits GitLab nécessaires, non disponibles ici.
- Protection de `main` : levée (appliquée par le propriétaire). À renforcer plus tard : `enforce_admins` et approbation obligatoire si un second mainteneur arrive.
- PR d'alignement (`package.json`, `.gitlab-ci.yml`) : autorisation distincte requise.
