# SITE-01 — Rapport d'audit de référence

Date : 2026-12-07. Branche : `chore/site-01-baseline-reconciliation`. Base : `main` = `c6ddfb9`.
Périmètre : documentaire uniquement. Aucun changement de code d'exécution, aucune fusion, aucune fermeture, aucun déploiement, aucun formulaire réel envoyé, aucune action sur le Diagnostic SI.
Compléments : [baseline](SITE-01-baseline.md), [matrice de réconciliation](SITE-01-reconciliation-matrix.md).

## 1. Synthèse

| Sujet | Résultat |
|---|---|
| Qualité technique de main | Bonne. Rejoué sur **Node 24 en CI** (run `47821870584`, SHA `3044119`) : `npm ci`, lint, 55 tests unitaires, build, 118 tests navigateur passent. Même résultat sur Node 22 en local. |
| Production | `indxone.com` sert `c6ddfb9`, identique à main. Sans erreur console, sans débordement horizontal (8 pages × 4 largeurs). |
| Discordance de source de déploiement | **Confirmée, décision prise : GitHub seul.** README, `package.json` et `.gitlab-ci.yml` désignent GitLab ; Netlify déploie depuis GitHub `main` depuis le 2026-10-07 au plus tard. Alignement préparé dans [SITE-01-GOV-plan.md](SITE-01-GOV-plan.md). |
| PR ouvertes | 5, obsolètes ou quasi intégrées comme PR. Éléments à conserver : tests de mise en page de #20 et hiérarchie d'accueil de #10 ([SITE-01-reusable-assets.md](SITE-01-reusable-assets.md)). |
| Dépendances | 17 vulnérabilités signalées (14 modérées, 3 hautes), toutes dans l'outillage. **`npm audit --omit=dev` : 0 vulnérabilité** (seule dépendance d'exécution : `@netlify/blobs`). Correctifs = montées majeures, non appliquées. |
| Accessibilité | Lighthouse accessibilité 95 à 96 : contrastes insuffisants (orange `#c8603a`). Navigation clavier et lien d'évitement présents. |
| Performance mobile | Accueil 89 (LCP 3,0 s), produits 91, votre-idée 92, collectivités 99, projets 100. |
| Branche `main` GitHub | **Protégée depuis le 2026-12-07** (protection classique appliquée par le propriétaire, vérifiée par lecture API : `protected=true`, PR obligatoire, contrôle `checks` requis, branche à jour, force push et suppression interdits, conversations résolues, contournement administrateur autorisé). Aucun ruleset : l'endpoint `rules/branches/main` renvoie `[]`, ce qui est attendu avec une protection classique. |
| Recommandation SITE-02 | **GO conditionnel** (voir §11). |

## 2. Environnement d'exécution et écart

Exigence du projet : Node 24, npm 11. Environnement d'audit : Node 22.23.5, npm 10.9.9. Conséquence : 5 avertissements `EBADENGINE` à `npm ci`. Tous les contrôles ont réussi malgré cet écart. Ils ont été rejoués sur **Node 24** par la CI GitHub (§3 bis), ce qui lève cet écart pour les contrôles de la CI.

## 3. Résultats des contrôles (exécutés, non supposés)

| Contrôle | Commande | Résultat |
|---|---|---|
| Installation | `npm ci` | 451 paquets, sortie 0, 5 avertissements de moteur |
| Lint CSS | `npm run lint:css` | sortie 0 |
| Tests unitaires | `npm run test:unit` | 5 fichiers, 55 tests passés |
| Build | `npm run build` | sortie 0 (`dist` produit) |
| Lint HTML | `npm run lint:html` | sortie 0 |
| Tests navigateur | `npx playwright test --trace off` | 118 passés (57,8 s), 0 échec |
| Audit dépendances | `npm audit` (sans correction) | 0 critique, 3 hautes, 14 modérées, 17 au total |

### 3 bis. Preuve CI sous Node 24

Workflow `Site checks` (`.github/workflows/`), run [`47821870584`](https://github.com/IndxOne/indxone-site/actions/runs/47821870584), SHA `3044119`, `actions/setup-node` avec `node-version: 24`.

| Étape CI | Résultat |
|---|---|
| `npm ci` | succès ; journal : « 17 vulnerabilities (14 moderate, 3 high) », identique au local |
| `npm run lint` (= `lint:css` puis `lint:html`) | succès |
| `npm run test:unit` | 5 fichiers, 55 tests passés |
| `npm run build` | succès |
| `npx playwright install --with-deps chromium` puis `npm run test:e2e` | 118 passés (52,0 s) |

Réserve : la CI n'exécute ni `format:check` ni `lint:dist`. Aucun contrôle de cette PR ne les couvre. Le `npm audit` est signalé dans les journaux mais ne fait pas échouer la CI.

Note : les tests d'envoi de `/votre-idee` simulent l'API (`POST /api/submit-idee` répond 501 sur le serveur statique local, comportement attendu des tests). Aucun envoi réel.

## 4. Dépendances

Hautes : `vite`, `source-map-js`, `ws` (transitives, via `vitest`). Modérées : `vitest`, `@vitest/mocker`, `stylelint` et ses dépendances (`file-entry-cache`, `flat-cache`, `rimraf`, `glob`), `@fullhuman/postcss-purgecss` et `purgecss`, `postcss-selector-parser`, `fast-uri`, `terser`.
Correctifs proposés par `npm audit` : `stylelint@18.2.0`, `stylelint-config-standard@41.1.0`, `@fullhuman/postcss-purgecss@9.1.0` (majeurs). Aucun n'a été appliqué (consigne).

Preuve de périmètre : `npm audit --omit=dev` renvoie **0 vulnérabilité** (info 0, faible 0, modérée 0, haute 0, critique 0). La seule dépendance d'exécution est `@netlify/blobs`, importée par les fonctions avec `node:crypto` et le module partagé. `vite` (haute) vient de `vitest`, `source-map-js` (haute) de `postcss`, `cssnano` et `stylelint`, `ws` (haute) de `jsdom`. Risque réel : chaîne d'approvisionnement du poste de développement et de la CI ; surface publique non concernée. À traiter dans un lot dédié avec test de non-régression du build.

## 5. Source de déploiement

| Source | Indication |
|---|---|
| `README.md` | « source de déploiement actuelle : GitLab. GitHub sert de miroir et de revue. » |
| `package.json` | dépôt et tickets : `gitlab.com/indxone-group/indxone-site` |
| `.gitlab-ci.yml` | lint, tests, build sur Node 24 |
| Netlify (API, site `indxone`, id `541e0fea…`) | dépôt `github.com/IndxOne/indxone-site`, fournisseur `github`, branche `main`, déploiement publié `c6ddfb9` |

Conclusion : la production suit GitHub. La documentation est périmée.

**Historique (API Netlify, 100 derniers déploiements du site `indxone`).** Les 11 plus anciens (2026-10-03) sont des déploiements de prévisualisation par API, sans lien de commit. Les 89 suivants, du 2026-10-07 au 2026-12-07, portent tous un lien `github.com/IndxOne/indxone-site/commit/…`, dont les 9 déploiements de production. Aucun ne pointe vers GitLab. Le dernier déploiement lié à GitLab est donc antérieur au 2026-10-07 ou hors de la fenêtre lue. `docs/audits/SEO-002A.1.md` indique déjà que les remarques GitLab « ne décrivent plus cette configuration ».

**GitLab (`gitlab.com/indxone-group/indxone-site`).** L'interface répond par une redirection (302) et l'API publique par `404 Project Not Found` : dépôt privé ou supprimé, **non lisible depuis cet environnement**. Je n'ai donc pas pu lire ses commits, ni ses réglages de miroir.

**Synchronisation vers GitHub : indices, sans preuve définitive.**
- GitHub : `mirror_url = null` (champ des miroirs en tirage uniquement, il ne couvre pas un miroir en poussée depuis GitLab).
- Les 8 derniers commits de `main` ont pour committer `GitHub` ou l'auteur lui-même ; les fusions récentes sont des PR GitHub (#18, #19, #26, #28). Un miroir en poussée depuis GitLab produirait des commits de GitLab, sans PR GitHub.
- Les webhooks du dépôt GitHub ne sont pas lisibles via le proxy (`Access … not permitted`).
- Conclusion : aucune synchronisation active observée côté GitHub ; **à confirmer côté GitLab** (Réglages > Dépôt > Miroirs de dépôts) avant d'archiver GitLab. Procédure dans [SITE-01-GOV-plan.md](SITE-01-GOV-plan.md) §2.

## 6. Contrat des formulaires

`netlify.toml` redirige `/api/submit-idee` vers `submit-idea` et `/api/contact` vers `contact-api`. Logique partagée dans `netlify/functions/_shared/forms.mjs` (validation, délai, piège à robots, livraison). Contrat documenté dans `docs/submission-contract.md` (endpoints, validation, retries, preview, limites). Tests unitaires `submit-idea` et `idea-client` couvrent la charge utile. Aucune soumission réelle effectuée sur la production ni sur Preview ; la recette humaine des formulaires se fait par simulation uniquement.

## 7. Mesures du site public (indxone.com, 2026-12-07)

Méthode : Playwright Chromium, 8 pages du sitemap × 320 / 375 / 390 / 1440 px ; Lighthouse 12.6.1 mobile ; HEAD sur les liens.

| Mesure | Résultat |
|---|---|
| Statut HTTP | 200 sur 32 chargements |
| Débordement horizontal | 0 cas sur 32 |
| Erreurs console | 0 |
| Images sans `alt` | 0 |
| Liens internes et `*.indxone.com` | 22 liens distincts, 0 en erreur |
| Cibles < 24 px (390 px) | 0 à 5 par page (accueil 4, produits 3, mentions 3, confidentialité 4, accessibilité 4, votre-idée 5) |
| Clavier | lien d'évitement présent partout ; indicateur de focus visible sur 100 % des arrêts testés (23 à 25 par page) sur 7 pages ; `/votre-idee/` : 21 sur 23, soit 2 arrêts sans indicateur |
| SEO | titre, description, canonique, `lang="fr"`, un seul `h1` sur 8 pages ; `og:title` absent sur `/projets/`, `/accessibilite/`, `/votre-idee/` ; JSON-LD absent sur `/produits/` et `/votre-idee/` |
| En-têtes | CSP, HSTS 1 an, `X-Frame-Options: SAMEORIGIN`, `nosniff`, Referrer-Policy, Permissions-Policy : tous présents |
| `robots.txt`, `sitemap.xml` | 200 ; 8 URL au sitemap |

Lighthouse mobile (performance / accessibilité / bonnes pratiques / SEO) :

| Page | Perf | A11y | BP | SEO | LCP |
|---|---|---|---|---|---|
| `/` | 89 | 95 | 100 | 100 | 3,0 s |
| `/collectivites/` | 99 | 95 | 100 | 100 | 1,8 s |
| `/projets/` | 100 | 95 | 100 | 100 | 1,0 s |
| `/produits/` | 91 | 95 | 100 | 100 | 2,8 s |
| `/votre-idee/` | 92 | 96 | 100 | 100 | 2,7 s |

Causes principales : feuille Google Fonts bloquant le rendu (~800 ms) ; contraste de `#c8603a` sur fond clair (3,6 à 4,04, seuil 4,5) pour le logo, les `section-label` et `hero-label` ; contraste `#4a5560` sur fond sombre de `.service-price` (2,39) ; badge « EN LIGNE » blanc sur vert (4,29). Ces constats sont des défauts de conception, pas des régressions.

## 8. Anomalies, risques, recommandations

| # | Constat | Gravité | Recommandation |
|---|---|---|---|
| A1 | Source de déploiement documentée (GitLab) ≠ réelle (GitHub) | Élevée | Décision prise : GitHub seul. Aligner la documentation (lot SITE-01-GOV). |
| A2 | Node 22 utilisé en local, Node 24 exigé | Faible, **levée** | CI Node 24 verte (§3 bis). |
| A3 | 17 vulnérabilités d'outillage | Moyenne | Lot de mise à jour dédié, sans correction automatique. |
| A4 | Contrastes de l'orange de marque insuffisants (WCAG AA) | Moyenne | Assombrir le texte orange ou le réserver aux grands titres ; contrôle à SITE-02. |
| A5 | LCP accueil 3,0 s, polices bloquantes | Moyenne | Précharger/auto-héberger les polices, `font-display: swap`. |
| A6 | `og:title` et JSON-LD absents sur certaines pages | Faible | Compléter à SITE-02. |
| A7 | 2 arrêts de focus sans indicateur sur `/votre-idee/` | Faible | Identifier les contrôles en recette humaine. |
| A8 | PR #14 mentionne le Diagnostic SI | Information | Ne pas reprendre en l'état (NO-GO Diagnostic SI). |
| A14 | Résidu de #10 sous-estimé dans la première version de la matrice (réécriture d'accueil, pas seulement prix) | Moyenne, **corrigée** | Conservé dans `reuse/` et [SITE-01-reusable-assets.md](SITE-01-reusable-assets.md). |
| A9 | Clone superficiel, historique non parcouru | Faible | Aucun impact sur les verdicts de contenu. |
| A11 | `main` GitHub non protégée, alors que source unique de production | Élevée, **levée** | Protection classique appliquée par le propriétaire et vérifiée (voir §1). Résidu : `enforce_admins` désactivé (contournement administrateur possible), 0 approbation requise (un seul mainteneur). |
| A12 | Synchronisation GitLab vers GitHub non vérifiable depuis cet environnement | Moyenne | Contrôle manuel côté GitLab ([SITE-01-GOV-plan.md](SITE-01-GOV-plan.md) §2). |
| A13 | `format:check` et `lint:dist` absents de la CI | Faible | Les ajouter au workflow dans un lot qualité. |
| A15 | Le Preview de `f12403d` a échoué (« Build script returned non-zero exit code: 2 ») : le scan de secrets Netlify a signalé la valeur de `NETLIFY_SITE_ID` écrite en clair dans `SITE-01-GOV-plan.md`. Le build local et la CI GitHub passaient. | Faible, **corrigée** | Identifiant retiré (`678c034`). Règle : ne jamais écrire en clair, dans `docs/`, une valeur d'identifiant de plateforme (site, projet, compte) ; le scan s'applique aussi aux fichiers sources. |
| A10 | `robots.txt` : `Disallow: /*.html?` et `Disallow: /*.json$` peuvent bloquer des ressources utiles | Faible | À vérifier avec Search Console. |

## 9. Critères de recette humaine

1. Production : ouvrir les 8 pages à 320 et 390 px, aucun défilement horizontal, menu utilisable.
2. Parcours clavier : Tab sur l'accueil et `/votre-idee/`, focus visible, lien d'évitement fonctionnel.
3. Formulaires : sur la Preview uniquement, simuler un envoi avec données fictives ; vérifier le message de succès et d'erreur. Jamais de formulaire réel prospect.
4. Contrastes : vérifier visuellement logo, étiquettes de section, prix de service.
5. Liens : parcourir les liens du pied de page et du Hub.
6. Confirmer la Preview (§ ci-dessous) identique à la production hors fichiers `docs/`.

## 10. Contre-revue indépendante

Une première contre-revue a été publiée sur la PR #29 (commentaire `7482800004`) : verdict GO conditionnel, 0 P0, 3 P1, 4 P2, 4 P3. Les 4 P2 sont corrigés dans cette version (matrice et rapport). Une revue par une autre session (Codex) ou un humain reste recommandée : la première revue a été faite par la même famille d'agent que l'auteur.

À examiner par un tiers : chiffres §3 bis et §7 ; méthode d'équivalence (matrice §4, limites incluses) ; historique de déploiement §5 ; plan SITE-01-GOV.

## 11. Recommandation SITE-02

**GO conditionnel.** Conditions restantes, toutes hors de ce dépôt ou en lot distinct :
1. ~~Protéger `main` sur GitHub (A11).~~ **Fait et vérifié.**
2. Vérifier côté GitLab l'absence de commits non repris et de miroir vers GitHub (A12), puis exécuter le lot SITE-01-GOV.
3. Périmètre SITE-02 limité à l'architecture Conseil / Studio ; reprise de la hiérarchie d'accueil de #10 (hors lignes tarifaires) et du texte Diagnostic SI de #14 uniquement sur décision explicite.
4. Reprise des tests de mise en page de #20 comme garde-fou ([SITE-01-reusable-assets.md](SITE-01-reusable-assets.md)).
5. Correction des contrastes et du chargement des polices rattachée à SITE-02 ou à un lot qualité.

Levée : condition de rejeu Node 24 (CI verte) et incertitude sur les vulnérabilités de production (0). SITE-02 n'est pas démarré.

## 12. Mesures du Preview Netlify (PR #29, mesurées sur `23a0cf7`)

URL : `https://deploy-preview-29--indxone.netlify.app` (en-tête `x-robots-tag: noindex`). Mêmes scripts qu'en §7, formulaires non utilisés.

| Mesure | Résultat |
|---|---|
| Statut HTTP | 200 sur 32 chargements |
| Débordement horizontal | 0 sur 32 |
| Liens vérifiés | 0 en erreur |
| Erreurs console | 1 type, sur 32 chargements : « Framing app.netlify.com violates CSP `default-src 'self'` ». Elle vient du bandeau de collaboration que Netlify injecte dans les Previews, pas du site ; absente en production. |
| Clavier | lien d'évitement présent partout ; moins d'arrêts de tabulation relevés sur les pages secondaires (15 à 20 contre 24), car les éléments injectés par Netlify perturbent le décompte. Non comparable à la production. |
| CI Netlify | règles de redirection et d'en-têtes : succès ; « Pages changed » : neutre (seuls des fichiers `docs/` changent) |

Conclusion : le Preview est équivalent à la production pour le contenu servi ; le diff de la PR ne contient que des fichiers `docs/`.

**Équivalence au SHA final.** Les mesures portent sur `23a0cf7` (déploiement `6b16a819…`). Le SHA final `3044119` (déploiement `6b16a85c…`, statut « ready ») ne diffère de `23a0cf7` que par `docs/gates/SITE-01-audit-report.md` (+15 lignes) : le contenu servi est inchangé. Les mesures n'ont pas été rejouées sur `3044119`. Les commits suivants de cette PR ne modifient que `docs/gates/`.
