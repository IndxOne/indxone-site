# SITE-02B — Critères de recette (avant implémentation)

Preuve = test automatique (A) ou constat humain (H) sur la Preview du SHA recetté. Une case non prouvée = non acquise.

## Contenu et engagements
1. (A+H) Aucune occurrence de « 580 », « TJM », « Immédiat », « Disponible », `dispo-card` sur l'accueil et dans le HTML servi ; aucune ligne tarifaire de #10 (1490/3490/6490).
2. (A) Prix collectivités et formulations Diagnostic/Cadrage identiques à `131930c` (comparaison de texte), sauf décision D7.
3. (A) `?type=` des 4 portes ∈ énumération serveur ; aucun `href` interne vers une cible inexistante ; ancres historiques présentes.
4. (A) `votre-idee/`, `js/votre-idee.js`, `netlify/functions/*`, `docs/submission-contract.md` : aucun diff.
5. (A) Toutes les URL de `sitemap.xml` répondent 200 sur la Preview.

## Navigation
6. (A) 5 entrées + 1 CTA ; « Produits » présent ; « Collectivités » absent du menu ; pas de pastille.
7. (A) Clavier : Tab/Shift+Tab, Entrée, `Escape` ; focus piégé dans le menu ouvert, rendu au bouton ; `aria-expanded` exact.
8. (A) Cibles tactiles ≥ 44 px ; lien actif `aria-current`.
9. (H) Nav glass lisible sur le fond le plus défavorable ; opaque si transparence réduite.

## Hero et accueil
10. (A) 320, 390, 440, 768, 1024, 1280 px : aucun défilement horizontal ; un seul CTA principal visible sans défilement ; titre ≤ 3 lignes à 320 px.
11. (A) Conseil, puis Studio, suivent le hero ; Studio est identifiable par son panneau et le menu (ancre #studio). Pas d'exigence de visibilité sans défilement à 390 × 844 (hero + visuel principal conservé sur mobile).
12. (A) Au plus une grille de cartes sur l'accueil ; texte total ≤ 70 % de l'actuel (caractères du `main`).
13. (A) Contraste ≥ 4,5:1 (texte normal), ≥ 3:1 (grand texte) calculé sur états repos, survol, focus ; aucun composant conçu pour fond sombre posé sur fond clair.
14. (A) Images : `width`/`height`, `alt` non vide, ≤ 80 Ko, ≤ 300 Ko au total ; CLS 0.
15. (H) Conseil dominant, Studio immédiatement identifiable ; sobriété ; aucune accumulation de cartes.

## Performance et accessibilité (Lighthouse mobile, 3 runs, médiane)
16. Accueil : performance ≥ 95, accessibilité ≥ 98, LCP ≤ 2,5 s, CLS 0 ; transfert ≤ 400 Ko hors images ; polices ≤ 120 Ko.
17. Autres pages : pas de régression (≥ valeurs mesurées en 02A, `docs/site-02/SITE-02A-measures.md`).
18. Console : aucune erreur CSP émanant du site.

## Processus
19. CI `checks` verte sous Node 24 sur le SHA recetté ; lint, unitaires, e2e rejoués.
20. Preview au SHA exact de la recette, indiqué dans le compte rendu.
21. Aucun merge, aucun déploiement production, aucun lot 02C à 02G.

## Checklist de recette humaine (≈ 15 min)
Mobile réel : menu (ouverture, fermeture, retour focus) · hero lisible sans zoom · CTA principal · Studio repéré · portes → formulaire avec le bon type · aucune mention de tarif journalier ni de disponibilité · captures nettes et autorisées · retour clavier sur desktop · mode « réduire la transparence ».
