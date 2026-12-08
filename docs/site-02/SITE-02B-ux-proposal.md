# SITE-02B — Proposition UX : navigation et accueil

Statut : **préparation, avant implémentation.** Base : SHA validé `131930c` (#32, recette SITE-02A 9/9 PASS). Branche : `feat/site-02b-home-navigation`. Décisions D1 à D6 en vigueur. Aucun lot 02C à 02G n'est démarré.

## 1. Contrôle des travaux concurrents (08/12/2026)
- `main` inchangé depuis le 02/11/2026 (`c6ddfb9`) : aucune fusion concurrente.
- Ouvertes : #29, #30, #31, #32, #33 (préparation précédente, remplacée par cette branche), puis #20, #15, #14, #13, #10 (anciennes, Draft ou non fusionnées, non touchées). #32 : tête `131930c`, état propre.
- Fichiers que 02B modifiera et qui sont aussi touchés ailleurs : `index.html`, `css/pages/home.css`, `_includes/nav.html` ↔ #10 (réécriture de l'accueil, **non reprise en bloc**, cf. `docs/gates/SITE-01-reusable-assets.md`) et #20 (espacements, déjà ciblés en 02A). Aucune autre branche active ne les modifie.

## 2. Architecture technique
- **Branche** `feat/site-02b-home-navigation` depuis `131930c`, PR Draft **vers `main`** : Netlify ne déploie des Deploy Previews que pour les PR dont la base est `main` (branch deploys limités à `main`). La PR contient donc les commits de #32 en amont ; #32 reste inchangée. Elle est lisible par commit : `131930c` marque la frontière.
- **Fondations préservées** : polices auto-hébergées, CSP durcie, jetons (`--text-accent`, `--text-on-dark`, `--glass-*`, `--focus-ring`…), correctifs de recette (bouton `.btn-ghost` sur carte claire, h3 sur carte sombre, grille de repères). Aucune modification de ces fichiers sans test associé.
- **Contrats intacts** : `votre-idee/`, `js/votre-idee.js`, `netlify/functions/*`, `docs/submission-contract.md`. Les portes d'entrée n'utilisent que des `?type=` / `?offre=` déjà acceptés.
- **URL** : `/`, `/collectivites/`, `/projets/`, `/produits/`, `/votre-idee/`, `/merci/`, `/mentions-legales/`, `/politique-confidentialite/`, `/accessibilite/` et leurs redirections `_redirects` sont conservées. Aucune page n'est créée. Les ancres historiques (`#services`, `#a-propos`, `#contact`, `#votre-projet`, `#terrain`, `#accompagnement`, `#lab`) restent valides.
- **Aucun lien vers une page non livrée** : Conseil et Studio du menu pointent vers des ancres de l'accueil (`/#conseil`, `/#studio`) tant que 02C/02D n'existent pas ; un test interdit tout lien interne dont la cible n'existe pas.

## 3. Direction UX
**Une marque, deux univers.** INDXONE Conseil (dominant) et INDXONE Studio (immédiatement identifiable, subordonné). Références : Apple (hiérarchie, respiration), Linear (sobriété, détails précis), Papillon (https://papillon.bzh/fr/ : hero immersif à un visuel dominant, titre centré sur ≤ 2 lignes, une phrase, deux actions, rangée de preuves discrète, nav en verre). On reprend la **grammaire** (un visuel fort, peu de texte), pas la palette : l'identité ivoire / encre / terracotta est conservée.

### 3.1 Navigation
- Barre glass (jeton `--glass-*`, repli opaque déjà livré) : logo à gauche ; au centre `Conseil · Studio · Réalisations · Produits · À propos` ; à droite **un seul** CTA « Échangeons sur votre projet » → `/votre-idee/`.
- « Collectivités » quitte le menu (lien direct conservé dans Studio et sur l'accueil) ; pastille « Nouveau » retirée ; « Solutions » disparaît. **Produits reste au menu (D4).**
- Mobile : logo, CTA compact, bouton menu ; feuille plein écran, 5 liens à 48 px, focus piégé, `Escape` ferme, focus rendu au bouton, défilement de la page bloqué derrière.
- Lien actif : `aria-current`, accent `--text-accent`.

### 3.2 Hero (Conseil)
- Fin du bloc de disponibilité : **suppression** du badge « Disponible », de la carte `dispo-card` (statut, localisation, **tarif consultant « 580 € HT / jour »**, **démarrage « Immédiat »**) et de l'`aria-label` « … et disponibilité ». Aucun TJM public, aucune promesse de démarrage.
- Contenu : sur-titre « INDXONE Conseil » ; titre existant « Vos projets numériques, bien pilotés. » ; une phrase (texte existant) ; **un CTA principal** « Échangeons sur votre projet » ; **un lien secondaire** « Voir les réalisations ».
- Rangée de preuves discrète, faits existants seulement : « 30+ projets menés · 5 ans de pilotage · Aisne, Île-de-France, à distance ».
- Visuel : cadre glass contenant une **capture réelle** d'une réalisation (démonstration communale ou Hub, à confirmer) plus un fond dégradé sobre aux couleurs de marque. Aucune illustration inventée.

### 3.3 Section « Deux univers » (juste sous le hero)
Deux panneaux seulement : **Conseil** (grand : cadrage et diagnostic SI, trois puces max, un lien) et **Studio** (plus petit : sites et services numériques, Collectivités, Produits, un lien). Studio visible sans défilement sur 390 × 844 en cadrant la fin du hero ; à défaut, le bord supérieur du panneau doit y apparaître.

### 3.4 Ordre de l'accueil (une idée par section)
1. Hero Conseil — 2. Deux univers — 3. **Conseil** (`#conseil`, contient l'actuel `#services` ; cadrage et diagnostic en deux lignes sobres, textes existants) — 4. **Réalisations** (3 visuels larges, preuves existantes : démonstration communale, transformation SI PME, Hub) — 5. **Studio** (`#studio` : Collectivités + bandeau Produits existant) — 6. **Par où commencer ?** (4 portes, voir 3.5) — 7. Méthode (3 étapes en une ligne) — 8. À propos — 9. Contact guidé.
Densité : au plus **une** grille de cartes (les portes) ; les autres blocs sont des panneaux, des lignes ou des visuels. Texte total de l'accueil visé : −30 % en caractères (mesure avant/après).

### 3.5 Portes d'entrée commerciales (simplifiées)
Quatre portes, libellés existants, `?type=` existants : « J'ai un projet » (`pilotage`), « J'ai besoin d'y voir clair » (`besoin`), « Je veux créer une solution » (`solution`), « Je veux automatiser une tâche » (`processus`). Les 9 types et la divulgation progressive relèvent de **02E** (hors périmètre ici). Les offres du formulaire (`cadrage_si`, `diagnostic_si`, `collectivites`) restent accessibles depuis leur section.

### 3.6 Contenus commerciaux
- Supprimés : TJM (580 € HT/jour), « Disponible », « Démarrage Immédiat ».
- **Inchangés** : prix collectivités (à partir de 1 490 € HT), formulations Cadrage SI et Diagnostic SI. Aucune nouvelle promesse Diagnostic SI.
- **Décision D7 à valider** : conserver à l'identique les lignes de prix de « Cadrage SI (2 900 € HT) » et « Diagnostic SI (à partir de 1 500 € HT) » sur l'accueil (recommandé : oui, ce sont des forfaits existants, pas un TJM) ou les déplacer vers le formulaire.

### 3.7 Visuels
Le site n'a aujourd'hui que des icônes. 02B ajoute des **captures réelles** (WebP, ≤ 80 Ko chacune, `width`/`height` fixés, `loading="lazy"` hors hero, `alt` descriptifs) sur les réalisations existantes, avec accord du propriétaire pour chaque capture. Budget : accueil ≤ 400 Ko hors images (inchangé), images ≤ 300 Ko au total.

## 4. Impacts sur les tests existants (à adapter, pas à supprimer sans remplacement)
`tests/e2e/navigation-v2.spec.js` impose aujourd'hui la carte de disponibilité (4 champs, « 580 € », « Immédiat ») : ces assertions sont **remplacées** par des assertions d'absence (aucun TJM, aucun « Immédiat », aucune `dispo-card`). Les tests de grille mobile du hero, de menu et de brand sont réécrits pour la nouvelle structure.

## 5. Risques
| Risque | Parade |
|---|---|
| Régression du menu mobile | Tests clavier, focus, `Escape`, 6 largeurs avant tout autre travail |
| Lien mort Conseil/Studio | Ancres d'accueil + test anti-lien mort |
| Fuite de tarif via reprise de #10 | Reprise sélective, test d'absence des motifs `1490/3490/6490`, `580`, `TJM` |
| Captures sans autorisation | Une capture = un accord explicite ; sinon visuel typographique |
| Poids images | Budget par image + Lighthouse 3 runs |
| Contraste en verre | Contraste calculé sur le fond le plus défavorable, repli opaque testé |

## 6. Décisions attendues avant implémentation
D7 (prix Cadrage/Diagnostic sur l'accueil), choix de la réalisation affichée dans le hero (démonstration communale ou Hub), autorisation des captures, GO d'implémentation.
