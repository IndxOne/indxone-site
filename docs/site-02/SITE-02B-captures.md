# SITE-02B : visuel principal et provenance

## Décisions appliquées
- D7 : prix Cadrage SI / Diagnostic SI et Collectivités retirés de l'accueil. Tarifs de référence et page Collectivités inchangés.
- Aucun TJM, aucune disponibilité sur l'accueil (test `site-02b-home.spec.js`).
- CTA : encre sur terracotta clair `#EE7B55` (6,6:1). Le blanc sur terracotta est proscrit (3,8 à 4,1:1).
- Polices : SITE-02A, auto-hébergées. Aucun appel Google Fonts (testé).

## Visuel principal : INDXONE Hub
- `img/home/hub-hero-1120.webp` (≈15 Ko), `hub-hero-640.webp` (≈7 Ko, mobile via `<picture>`).
- **Illustration à données fictives**, légendée « aperçu illustratif · données fictives ». Ce n'est PAS une capture réelle.
- Source reproductible : `docs/site-02/hub-visual/` (HTML + script de rendu).
- À valider par le propriétaire avant intégration définitive. Capture réelle (données fictives uniquement) possible ensuite ; remplacement sans changement de structure.

## Provenance à confirmer par le propriétaire
- « 30+ projets menés », « 5 ans de pilotage » : déclaratifs, mention « non audités par un tiers » sur l'accueil. Confirmer ou retirer.
- Références : badges Démonstration / Mission / Produit actif. La démonstration communale est « présentée à la mairie pour validation » (non officielle).
- Studio : « Particuliers » = « Un projet personnel à concrétiser ». Libellé à confirmer.
