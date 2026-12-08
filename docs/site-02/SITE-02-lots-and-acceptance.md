# SITE-02 — Découpage fonctionnel et critères d'acceptation

Date : 2026-12-07. Statut : **préparation, aucune implémentation**. Compagnon de [SITE-02-ux-proposal.md](SITE-02-ux-proposal.md).

## 1. Contraintes

- Stack inchangée (HTML, CSS modulaire, JavaScript, Netlify). Aucun script tiers ajouté.
- Contrats de formulaires inchangés (`docs/submission-contract.md`, `netlify/functions/`).
- CSP durcie, jamais assouplie. Aucune donnée réelle, aucun envoi réel de formulaire pendant les tests.
- Un lot, une PR en Draft depuis `main`, un Preview Netlify, une contre-revue. `main` protégée : PR et contrôle `checks` obligatoires.
- Aucun merge, déploiement en production ni suppression de pipeline GitLab sans autorisation explicite.
- Aucune nouvelle promesse sur le produit Diagnostic SI (G-GO non levé).

## 2. Lots

Ordre : A, B, C en parallèle possible, puis D, E, F, G. Estimations en jours de travail d'un seul exécutant, hors attente de validation.

| Lot | Contenu | Dépend de | Estimation |
|---|---|---|---|
| **02A Fondations** | Jetons de contraste (`--text-accent`, vert, texte sur fond sombre), auto-hébergement des polices, retrait de Google Fonts et durcissement de la CSP, échelle d'espacements et de typographie | aucune | 1,5 |
| **02B Navigation et accueil** | Nouveau menu (5 entrées + CTA), accueil en deux univers, « Par où commencer ? », hero mobile, bandeau produits, reprise des éléments retenus de #10 | 02A | 2,5 |
| **02C Conseil** | Page `/conseil/`, offres, méthode, preuves, CTA | 02A | 1,5 |
| **02D Studio** | Page `/studio/` (3 publics), rattachement de `/collectivites/` (lien, fil d'Ariane, classe `.demo-meta` de #20) | 02A | 1,5 |
| **02E Parcours de contact** | 9 types dans `votre-idee/index.html` et `js/votre-idee.js`, lecture de `?type=` et `?offre=`, tests unitaires et navigateur (simulation) | 02B, 02C, 02D | 1,5 |
| **02F SEO et analytique** | Titres, descriptions, canoniques, `og:title` manquants (`/projets/`, `/accessibilite/`, `/votre-idee/`), JSON-LD (`/produits/`, `/votre-idee/`, `/conseil/`, `/studio/`), `sitemap.xml`, événements Plausible existants | 02B à 02D | 1 |
| **02G Qualité et recette** | Tests de mise en page repris de #20 et étendus, audit a11y et Lighthouse, mesures aux 6 largeurs, recette humaine sur Preview | tous | 1,5 |

Total indicatif : 11 jours de travail. Chemin critique : 02A, 02B, 02E, 02G.

## 3. Critères d'acceptation par lot

**02A**
- Aucun échec `color-contrast` dans Lighthouse (jeu de 5 pages) ; contrastes de la table du §6 de la proposition atteints.
- Aucune requête vers `fonts.googleapis.com` ni `fonts.gstatic.com` ; `Content-Security-Policy` sans ces deux hôtes ; polices servies depuis `/fonts/` en WOFF2.
- LCP mobile de l'accueil ≤ 2,5 s ; CLS = 0 ; performance Lighthouse mobile de l'accueil ≥ 95 (aujourd'hui 89).
- Licence des polices consignée dans `docs/`.

**02B**
- Menu : 5 entrées et un CTA ; opérable au clavier ; ouverture et fermeture mobile testées ; focus piégé dans le menu ouvert, retour du focus à la fermeture.
- Hero lisible à 320 px sans défilement horizontal ; un seul CTA principal visible sans défilement.
- Conseil au premier plan : le premier élément de contenu après le hero est Conseil, Studio visible sans défilement à 390 × 844.
- Chaque entrée de « Par où commencer ? » mène à `/votre-idee/?type=…` avec une valeur acceptée par le serveur.
- Aucune ligne tarifaire de #10 (1490 / 3490 / 6490, TJM).

**02C et 02D**
- Un `h1` par page, hiérarchie de titres sans saut, `lang="fr"`, titre et description uniques, canonique correcte.
- Chaque page : un CTA principal, au plus un secondaire.
- Aucune affirmation non vérifiable : toute preuve cite une réalisation existante.
- `/collectivites/` : contenu, prix et URL inchangés ; seul le rattachement à Studio évolue.

**02E**
- Les 9 types du §7 de la proposition sont sélectionnables ; `?type=` et `?offre=` préremplissent le choix ; une valeur inconnue retombe sur « aucun choix » sans erreur.
- `submit-idea.mjs`, `contact-api.mjs`, `forms.mjs` et `docs/submission-contract.md` : **diff vide**.
- Tests unitaires et navigateur passent ; envoi simulé uniquement, aucun envoi réel.

**02F**
- Les 4 pages sans `og:title` en ont un ; JSON-LD valide (aucune erreur du validateur schema.org) ; `sitemap.xml` liste les nouvelles URL et le test `seo` passe.
- `robots.txt` examiné : règles `Disallow: /*.html?` et `/*.json$` justifiées ou corrigées.

**02G**
- 0 débordement horizontal sur chaque page de `sitemap.xml` à 320, 375, 390, 768, 1280 et 1440 px.
- Harmonisation du pied de page (reportée de SITE-INT-01, constat R3) : le contenu du footer (`css/components/footer.css`, `max-width: 960px` aux lignes 12 et 65) s'aligne sur `--wrap-max` (1080 px), sur toutes les pages. Mesure de départ : retrait de 60 px par côté à 1280 px ; test de géométrie associé.
- Lighthouse mobile sur chaque page : accessibilité ≥ 98, bonnes pratiques = 100, SEO = 100, performance ≥ 90 (accueil ≥ 95).
- Navigation clavier : indicateur de focus visible sur 100 % des arrêts, lien d'évitement fonctionnel, cibles tactiles ≥ 44 px à 390 px.
- `prefers-reduced-motion` respecté ; aucune erreur console sur Production et Preview.
- CI complète verte (lint, tests unitaires, build, tests navigateur) sur Node 24.
- Recette humaine signée sur la Preview (voir §5).

## 4. Critères transverses

| Critère | Seuil |
|---|---|
| Poids de la page d'accueil (transfert, mobile) | ≤ 400 Ko hors images ; polices ≤ 120 Ko |
| Scripts tiers | Plausible uniquement (existant) |
| Régressions | Les 118 tests navigateur et 55 tests unitaires actuels passent sans modification de leur intention |
| Accessibilité | Aucun échec WCAG 2.1 AA détecté par Lighthouse et par revue clavier |
| Réversibilité | Chaque lot est revenable par `git revert` d'un seul commit de fusion |

## 5. Recette humaine (par vous)

1. Accueil à 390 px sur un vrai téléphone : le message Conseil est compris en 5 secondes ; Studio est repérable.
2. Parcours Conseil : accueil, `/conseil/`, « Échangeons sur votre projet », envoi **simulé** sur la Preview.
3. Parcours Studio : accueil, `/studio/`, un des trois publics, envoi simulé.
4. Clavier seul sur desktop : menu, cartes, formulaire.
5. Lecture des textes : aucune promesse ni prix non validé, rien sur le Diagnostic SI au-delà de l'existant.
6. Décision GO ou NO-GO par lot.

## 6. Reprise des acquis

| Acquis | Lot | Usage |
|---|---|---|
| #10 : « Par où commencer ? » et `?type=` | 02B, 02E | À réécrire avec les 9 types |
| #10 : règles de hero mobile | 02B | À tester aux 6 largeurs |
| #10 : À propos, approche, « Sur le terrain » | 02B | Texte à valider |
| #20 : `layout-gaps.spec.js` | 02G | Étendu à l'accueil, `/conseil/`, `/studio/`, `/collectivites/` |
| #20 : `.demo-meta`, hero Projets à 2 colonnes | 02D, 02B | Reprise directe |
| #10 : offres 1490 / 3490 / 6490, « Kit de lancement » | — | **Non repris** sans décision de prix |
| #14 : carte « Diagnostic SI PME » | — | **Non reprise** (D5) |

Référence : [SITE-01-reusable-assets.md](../gates/SITE-01-reusable-assets.md) et copies `docs/gates/reuse/`.

## 7. Risques

| Risque | Effet | Parade |
|---|---|---|
| Polices auto-hébergées : mauvaise licence ou fichiers lourds | Blocage légal, régression de poids | Sous-ensemble latin, 6 fichiers au plus, licence consignée |
| Durcissement de la CSP casse une page | Page blanche en production | Test e2e sur toutes les pages ; Preview vérifiée avant fusion |
| Changement de menu | Perte de repères, de trafic SEO | URL existantes conservées ; redirections inutiles ; suivi Plausible 30 jours |
| Extension du formulaire | Rejet serveur d'une valeur | Table du §7 de la proposition vérifiée par test unitaire contre `submit-idea.mjs` |
| Scan de secrets Netlify (incident A15) | Preview en échec | Aucun identifiant de plateforme en clair dans `docs/` ni dans les sources |
| Diagnostic SI | Promesse commerciale prématurée | Texte existant seulement ; décision D5 |
| Dérive de périmètre | Délais, qualité | 7 lots, une PR chacun, une contre-revue chacun |

## 8. Suites

Aucune implémentation tant que vous n'avez pas donné le GO de lancement avec les décisions D1 à D6 de [SITE-02-ux-proposal.md](SITE-02-ux-proposal.md). Premier lot proposé : 02A, indépendant et à faible risque produit.
