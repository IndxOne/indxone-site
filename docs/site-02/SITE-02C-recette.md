# SITE-02C — Page Conseil : périmètre livré et checklist de recette

Issue : IndxOne/indxone-site#36. Base : `b67d84ccf970760d695bad2c587343fd958fbb9e` (PR #35). Branche : `feat/site-02c-conseil`.

## Livré
- `/conseil/` (`conseil/index.html`) autour de quatre axes : Cadrage et AMOA ; Pilotage de projets SI ; Transformation digitale et Modern Workplace ; Conseil SI PME. Chaque axe : situation du client, résultat obtenu (pas d'inventaire de technologies).
- Méthode en quatre étapes. Preuves avec leur nature : expérience salariée (hors IndxOne) et produit actif IndxOne Hub.
- CTA principal : `/votre-idee/?type=pilotage&offre=cadrage_si` (contrat existant, valeurs acceptées par le serveur). Un secondaire : « Voir les réalisations » (`/projets/`).
- Navigation : « Conseil » pointe vers `/conseil/` (`aria-current` sur la page) ; l'ancre `/#conseil` reste sur l'accueil.
- Intégration technique minimale : `conseil` ajouté à `scripts/build.js` (HTML_DIRS), à la liste de contenu de PurgeCSS (`postcss.config.js`), `css/pages/conseil.css` (importé par `css/style.css`), entrée `sitemap.xml` et route dans `tests/unit/seo.test.js` (le test exige l'égalité sitemap / pages).
- Jetons, composants `h2b-*` et polices locales de SITE-02B réutilisés ; aucun nouveau jeton.

## Garde-fous respectés
Aucun tarif, TJM, engagement de disponibilité ni promesse Diagnostic SI (aucun lien `offre=diagnostic_si`). La DSI partagée est décrite comme accompagnement à qualifier, sans engagement préétabli. Aucun serveur, formulaire ni type modifié. Hors périmètre : SEO global (02F), footer (02G), Studio (02D), formulaire (02E).

## Remarque
La capture IndxOne Hub (déjà validée sur l'accueil, données fictives) contient le mot « TJM » dans l'interface du produit ; il n'y a aucun TJM publié dans le texte de la page.

## Checklist de recette (Preview)
| # | Contrôle | Attendu |
|---|---|---|
| 1 | `/conseil/` charge ; un seul h1 ; titres sans saut | OK |
| 2 | Quatre axes visibles, chacun avec « Votre situation » et « Ce que vous obtenez » | OK |
| 3 | Aucun prix, TJM, disponibilité, promesse Diagnostic SI | absents |
| 4 | CTA principal mène à `/votre-idee/?type=pilotage&offre=cadrage_si` ; un seul secondaire | OK |
| 5 | Preuves : badge de nature ; expérience salariée distincte de INDXONE | OK |
| 6 | Navigation : Conseil actif sur `/conseil/` ; `/#conseil` fonctionne sur l'accueil | OK |
| 7 | 320, 375, 390, 768, 1280, 1440 px : aucun débordement, cibles de 44 px | OK |
| 8 | Clavier : focus visible, ordre logique, lien d'évitement | OK |
| 9 | Aucune soumission réelle de formulaire | confirmé |
| 10 | Accueil, /projets/, /collectivites/ inchangés visuellement | OK |
| 11 | CI complète verte ; Preview à jour | OK |
