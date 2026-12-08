# SITE-02G — Rapport qualité globale

Base : `92dbf9d` (SITE-02F). Branche : `feat/site-02g-qualite-globale`. Issue #44.
Gel fonctionnel : seules les anomalies démontrées sont corrigées. Contre-revue indépendante : **non réalisée ici** (phase 2, Codex).

## 1. Synthèse

| Domaine | Résultat |
|---|---|
| Géométrie 10 pages × 6 largeurs (320/375/390/768/1280/1440) | 0 débordement horizontal (60/60) |
| Footer sur `--wrap-max` | Corrigé (était 960 px), mesuré identique à `.h2b-wrap` |
| Clavier : focus visible, lien d'évitement, cibles 44 px à 390 | 10/10 après 3 corrections |
| Mouvement réduit, erreurs console | 10/10 |
| Lighthouse mobile, 10 pages | Seuils atteints partout (voir §3) |
| Node 24 / npm 11, worktree propre | lint OK, 145 unit, 266 e2e (base) ; dist reproductible |
| Suite complète finale | lint OK, 145 unit, **407 e2e** passés (0 retry) |
| Dépendances prod | 0 vulnérabilité |
| Dépendances dev | 17 alertes historiques requalifiées (§4) |
| Secrets | Aucun fichier sensible suivi ; aucun secret dans le dépôt |

## 2. Anomalies démontrées et corrections (seules modifications)

| # | Constat (preuve) | Correction | Fichier |
|---|---|---|---|
| A1 | Footer en `max-width: 960px`, hors `--wrap-max` ; liens contact étirés | Footer aligné sur `--wrap-max` / `--section-x`, liens compacts 44 px de haut | `css/components/footer.css` |
| A2 | Bouton menu mobile 30 px de haut à 390 px (cible < 44 px) sur 10/10 pages | 44×44 px, barres centrées, position visuelle conservée | `css/components/nav.css` |
| A3 | `/votre-idee/` : focus déplacé sur la légende au chargement, lien d'évitement court-circuité | Déplacement du focus uniquement après navigation utilisateur (`showStep(0, false)` à l'init) | `js/votre-idee.js` |
| A4 | `select#offer-intent` sans indicateur de focus visible (bordure seule) | `:focus-visible` outline 2 px sur champs du formulaire | `css/pages/votre-idee.css` |

Tests alignés (non fonctionnels) : `navigation-v2.spec.js` (assertion légacy 960 → 1080 : changement voulu A1) ; `site-02f` (interception plausible.io, flake réseau sous charge).
Contrats serveur inchangés : `submit-idee.mjs`, `contact-api.mjs`, `forms.mjs`, `docs/submission-contract.md` non touchés.

## 3. Lighthouse mobile (build locale, Lighthouse 12, Chromium)

| Page | Perf | A11y | BP | SEO | LCP (ms) | CLS |
|---|---|---|---|---|---|---|
| / | 99 | 100 | 100 | 100 | 2251 | 0 |
| /conseil/ | 99 | 100 | 100 | 100 | 1935 | 0 |
| /studio/ | 99 | 100 | 100 | 100 | 2102 | 0 |
| /collectivites/ | 99 | 100 | 100 | 100 | 1958 | 0 |
| /produits/ | 99 | 100 | 100 | 100 | 2103 | 0 |
| /projets/ | 98 | 100 | 100 | 100 | 2102 | 0,018 |
| /votre-idee/ | 100 | 100 | 100 | 100 | 1801 | 0 |
| /mentions-legales/ | 100 | 100 | 100 | 100 | 1801 | 0 |
| /politique-confidentialite/ | 99 | 100 | 100 | 100 | 2101 | 0 |
| /accessibilite/ | 99 | 100 | 100 | 100 | 1954 | 0 |

Critères : a11y ≥ 98, BP = 100, SEO = 100, perf ≥ 90 (accueil ≥ 95), LCP accueil ≤ 2,5 s, CLS accueil 0 : **tous atteints**.
Mesures faites sur la build locale. Sur une Preview Netlify, les scores sont abaissés **sans masquage** par : `X-Robots-Tag: noindex` (SEO), barre Netlify (erreur console → Best Practices). Écart documenté, non corrigeable côté code ; à remesurer sur le domaine de production après publication.
Note : /projets/ CLS 0,018 (page non-accueil, seuil de bon CLS 0,1 : OK, non corrigé).

## 4. Sécurité et dépendances

- `npm audit --omit=dev` : 0. `npm audit` complet : 17 (14 modérées, 3 hautes) — `source-map-js`, `vite`, `ws`. Toutes dans l'outillage build/test (non livrées dans `dist`, non exécutées en production). Correctifs = montées majeures ; `npm audit fix --force` **non appliqué** (décision : lot outillage dédié, hors gel).
- Secrets : aucun `.env`/clé suivi ; parcours dépôt sans occurrence.
- CSP (`netlify.toml`) : `default-src 'self'`, scripts/connect limités à `'self'` + `plausible.io`, `frame-ancestors 'self'`, `form-action 'self'`, `base-uri 'self'`. En-têtes : HSTS, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy. Risque résiduel connu : `style-src 'unsafe-inline'` (styles inline légacy) — à traiter dans un lot ultérieur.
- Artefact `dist` : contient uniquement HTML/CSS/JS/img/fonts ; pas de sources de test.

## 5. Reproductibilité Node 24 / npm 11

Worktree propre à `92dbf9d`, `npx -p node@24 -p npm@11` : `npm ci`, lint, unit, build, e2e verts. Deux builds successifs → même empreinte SHA-256 de `dist` (`b479bc95…1ab6`).

## 6. Formulaire, brouillons, consentement, simulation, analytique

Couvert par les e2e existants (SITE-02E/02F) + 02G, tous verts : neuf types, quatre intentions d'offre, valeurs inconnues, brouillons non écrasés, scénario SITE-02E-FIX (intention d'offre non persistante), consentement requis, honeypot, UUID/horodatage, déduplication, simulation Preview sans conversion, aucun événement Plausible hors production, événements sans donnée personnelle (propriétés fermées). Lien d'évitement et focus de `/votre-idee/` corrigés (A3).

## 7. Risques résiduels

1. R4 : suppression de `body { overflow-x: hidden }` global — lot dédié post-02G (non bloquant : 0 débordement mesuré).
2. 17 alertes dev (§4).
3. `style-src 'unsafe-inline'`.
4. Scores Preview ≠ production (noindex, barre Netlify).
5. Objectifs Plausible à créer côté compte (configuration externe, non faite).
6. 15 PR ouvertes, empilées (§8).

## 8. Stratégie de publication, consolidation et retour arrière

État observé (API GitHub) : `main` protégée ; PR Draft vers `main` : #43 (02F) ← #41 (02E) ← #39 (02D) ← #37 (02C) ← #35 (intégration 02A/02B) ← #34/#32 ; PR gouvernance #29/#30/#31 ; PR historiques #10/#13/#14/#15/#20.
Les PR 02x pointent toutes vers `main` mais **contiennent les commits des précédentes** (chaîne linéaire de branches).

Stratégie recommandée (une seule fusion finale) :
1. Geler le candidat : la présente branche 02G contient 02A→02G (base `92dbf9d`).
2. Après contre-revue Codex OK et GO du propriétaire : fusionner **la PR 02G seule** vers `main` (merge commit ou squash unique, décision du propriétaire), ce qui intègre toute la chaîne.
3. Fermer ensuite les PR sources #43…#32 comme « intégrées » (jamais avant), après vérification que leur diff vers `main` est vide.
4. Traiter à part #29/#30/#31 (gouvernance) et #10/#13/#14/#15/#20 (historiques) : décision explicite, ne pas les fusionner par défaut.

Retour arrière :
- Netlify : « Publish deploy » sur le dernier déploiement production sain (instantané, sans rebuild).
- Git : `git revert -m 1 <merge>` sur `main` si merge commit (ou revert du commit unique si squash) ; pas de force-push.
- Les URL canoniques et redirections (`_redirects`) sont inchangées par 02G.

## 9. Décision

**GO conditionnel** pour la phase 2 (contre-revue indépendante du SHA gelé), pas encore GO publication.
Conditions de levée du NO-GO publication : (a) contre-revue Codex sans réserve bloquante, (b) CI et Preview verts sur le SHA final, (c) checklist ci-dessous validée par le propriétaire, (d) autorisation explicite de fusion/publication. Diagnostic SI : G-GO **non levé**.

## 10. Checklist de publication (distincte, aucune action exécutée)

Avant fusion :
- [ ] Contre-revue Codex terminée sur le SHA final ; aucun changement après gel.
- [ ] Protection de `main` confirmée (revues requises, checks requis).
- [ ] Stratégie de fusion unique arrêtée (merge vs squash) ; PR sources conservées jusqu'à fusion.
- [ ] Miroir GitLab : état et direction de synchronisation vérifiés.
- [ ] Netlify : publication automatique de `main` comprise ; dernier déploiement sain identifié pour rollback.
- [ ] Netlify Forms : notifications destinataires vérifiées (aucun envoi réel pendant la recette).
- [ ] Plausible : objectifs de `SITE-02F-analytics-events.md` créés dans le compte ; Preview exclue (domaine `indxone.com` uniquement).
- [ ] Coûts / limites : pageviews Plausible facturables (événements inclus), quota Netlify Forms, minutes de build.
- [ ] Aucune donnée personnelle dans analytics (revue des propriétés).

Après publication :
- [ ] Remesure Lighthouse sur le domaine de production.
- [ ] Indexation : sitemap soumis, robots.txt, canoniques, absence de noindex en production.
- [ ] Conversions réelles : un envoi réel de contrôle, autorisé par le propriétaire, et objectif Plausible correspondant.
- [ ] Redirections 301 (anciennes URL) vérifiées.
- [ ] Surveillance 48 h (erreurs, formulaire, Forms).
