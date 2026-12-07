# SITE-02B — Navigation et accueil : préparation

Base : SHA validé de #32, `131930c` (recette SITE-02A 3/3 PASS, 07/12/2026). Branche : `feat/site-02b-nav-home`. **Préparation uniquement : aucune modification de code applicatif dans ce lot documentaire.** Décisions D1 à D6 inchangées (Conseil/Studio, 9 types en 02E, Produits au menu, Diagnostic SI : formulation existante, pas de TJM public, tarifs collectivités inchangés).

## 1. État actuel (mesuré sur la base)
- **Menu** (`_includes/nav.html`) : Solutions · Réalisations · Produits · Collectivités + pastille « Nouveau » · À propos, CTA « Démarrer un projet » (desktop) et « Échangeons sur votre projet » (mobile). Bouton mobile `aria-expanded`, `Escape` géré (`js/main.js`) ; piégeage du focus à vérifier.
- **Accueil** (`index.html`) : hero (disponibilité, stats), « Par où commencer ? », services (Conseil SI et collectivités), terrain, méthode, à propos, contact guidé, bandeau produits.
- Pages `/conseil/` et `/studio/` : inexistantes (02C/02D).

## 2. Périmètre 02B
| # | Lot | Fichiers probables | Notes |
|---|---|---|---|
| B1 | Menu : Conseil · Studio · Réalisations · Produits · À propos + un CTA | `_includes/nav.html`, `css/components/nav.css`, `js/main.js` | « Collectivités » quitte le menu (lien direct conservé), pastille « Nouveau » retirée. Conseil/Studio pointent vers des ancres de l'accueil tant que 02C/02D n'existent pas (aucun lien mort). |
| B2 | Hero Conseil : un CTA principal, un lien secondaire, une preuve chiffrée ; disponibilité masquée en mobile | `index.html`, `css/pages/home.css`, `css/components/hero.css` | Reprise de la règle hero mobile de #10 (patch `docs/gates/reuse/PR10-residual-home-entry.patch`, à rejouer sélectivement). |
| B3 | « Deux univers » : cartes Conseil (grande) et Studio (petite) | `index.html`, CSS accueil | Sobriété : deux cartes, pas de grille. Studio visible sans défilement à 390 × 844. |
| B4 | « Par où commencer ? » par besoin → `/votre-idee/?type=…` | `index.html` | Valeurs **déjà acceptées** par le serveur (pilotage, besoin, solution, processus, mariage, site, application, activite, idee_floue). Aucune modification du formulaire ni de son contrat (le formulaire à 9 types est 02E). |
| B5 | Bandeau produits rattaché aux deux univers ; ordre des sections de l'UX proposal | `index.html`, `_includes/corporate-fr.html` | Contenu existant réordonné ; textes inchangés sauf libellés de navigation. |

Hors périmètre : TJM et disponibilité (aucun TJM public), pages Conseil/Studio, formulaire, SEO/JSON-LD (02F), polices et jetons (faits en 02A).

## 3. Critères d'acceptation (reprise de SITE-02-lots-and-acceptance + 02A)
1. Menu : 5 entrées + 1 CTA ; clavier complet ; ouverture/fermeture mobile ; focus piégé dans le menu ouvert puis rendu au bouton ; `Escape` ferme.
2. Hero lisible à 320 px sans défilement horizontal ; un seul CTA principal visible sans défilement.
3. Conseil en premier plan (premier contenu après le hero) ; Studio visible sans défilement à 390 × 844.
4. Chaque porte de « Par où commencer ? » mène à `/votre-idee/?type=…` avec une valeur acceptée par le serveur (test).
5. Aucune ligne tarifaire de #10 (1490 / 3490 / 6490, TJM) ; tarifs collectivités inchangés.
6. Contraste AA (≥ 4,5:1) sur tous les nouveaux textes, y compris en états repos/focus ; cibles tactiles ≥ 44 px ; actions lisibles au repos (leçon de la recette 02A : un composant conçu pour fond sombre ne se pose pas sur fond clair).
7. Home : transfert ≤ 400 Ko hors images, Lighthouse a11y ≥ 98, perf ≥ 95, CLS 0 (3 runs).
8. Largeurs testées : 320, 390, 440, 768, 1024, 1280.

## 4. Tests de régression prévus
- E2E : menu (clic, clavier, focus trap, Escape, 6 largeurs) ; liens `?type=` ; absence de lignes tarifaires ; débordement horizontal ; contraste calculé (helper de `tests/e2e/site-02a-recette.spec.js`) ; cible 44 px.
- Unit : table des `type` du site ⊂ énumération serveur (`netlify/functions/_shared/forms.mjs`).
- Rejeu complet : lint, unit, build, e2e, CI Node 24.

## 5. Risques
| Risque | Parade |
|---|---|
| Liens Conseil/Studio sans page cible | Ancres de l'accueil jusqu'à 02C/02D ; test anti-lien mort |
| Reprise de #10 apportant des tarifs | Rejeu **sélectif** du patch, relecture du diff, test d'absence tarifaire |
| Menu mobile : régression d'accessibilité | Tests clavier/focus avant intégration |
| Textes éditoriaux non validés | Textes existants réutilisés ; toute nouvelle formulation soumise à validation avant recette |

## 6. Preview explicite (point d'attention)
Constat : Netlify ne déploie que `main` en branche (`allowed_branches: [main]`) et crée des Deploy Previews seulement pour les PR dont la **base est `main`**. Une PR empilée (base = `feat/site-02a-foundations`) **ne déclenche donc pas** de Preview automatique.
Options pour la recette 02B (à choisir par le propriétaire, aucune n'est appliquée) :
- **A. PR Draft de la branche 02B vers `main`** : Preview automatique ; le diff inclut les commits de #32 tant qu'elle n'est pas fusionnée ; #32 inchangée.
- **B. Déploiement brouillon (non production) par l'API Netlify** de la branche candidate : URL propre, sans toucher aux réglages ni à main ; action explicite à autoriser.
- **C. Attendre la fusion de #32** (non autorisée aujourd'hui).
Recommandation : A pour la recette (traçabilité GitHub), en gardant une PR empilée comme vue de revue lisible.

## 7. Estimation
≈ 2,5 jours (SITE-02-lots-and-acceptance). Chemin : B1 → B2 → B3 → B4 → B5, tests à chaque lot.

## 8. Décisions attendues avant implémentation
1. GO d'implémentation de SITE-02B (cette préparation n'en vaut pas).
2. Option de Preview (A, B ou C).
3. Cible des entrées « Conseil » et « Studio » avant 02C/02D (ancres de l'accueil proposées).
