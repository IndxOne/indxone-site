# SITE-INT-01-FIX — Alignement desktop de l'accueil

Origine : recette d'intégration PR #35 (d041de4), anomalie desktop. Périmètre : mise en page uniquement, direction artistique inchangée.

## Diagnostic (mesures Playwright, 1024 à 1920 px)

| Constat | Cause | Correctif |
|---|---|---|
| Libellés « Qui je suis » et « Parlons-nous » décalés vers la gauche dès 1280 px (x = 56 au lieu de 100 à 1280 ; 130 au lieu de 180 à 1440) | Règle héritée `home.css` : `.about-block > .section-label, .contact > .section-label { max-width: 1180px }`, supérieure à `--wrap-max` (1080 px) | `#a-propos > .section-label` et `#contact > .section-label` : `max-width: var(--wrap-max)`, `margin-inline: auto` (`css/pages/home-v2.css`) |
| Rectangle gris/clair en bas de page | Les deux liens de contact (`.contact-link`, fond blanc, bordure) étaient étirés en barres pleines de 1080 px | `#contact .contact-links` en ligne repliable, liens à largeur de contenu |
| Quatrième étape de la méthode | Non reproduite sur le build à 701, 800, 900, 901, 960, 1024 à 1920 px : aucune étape ne dépasse son conteneur. Constat de grille : 4 colonnes de 185 px dès 901 px | Grille à 4 colonnes jusqu'à 1000 px puis 2 colonnes ; `min-width: 0` et `overflow-wrap: anywhere` sur les étapes |
| Titre Contact en retrait de 33 px | Rembourrage interne de la carte (voulu) | Conservé ; le bord de la carte est aligné sur la grille |

Aucun `overflow-x: hidden` ajouté. La règle globale antérieure `body { overflow-x: hidden }` (`css/base.css`) existe toujours ; les tests la neutralisent pour mesurer la géométrie réelle.

## Hors périmètre signalé
Le pied de page (composant partagé par toutes les pages) est limité à 960 px, soit 60 px de retrait de chaque côté de la grille de l'accueil à 1280 px. Non modifié : changement transverse.

## Tests ajoutés
`tests/e2e/site-int-01-layout.spec.js`, 5 tests aux largeurs 1024, 1100, 1280, 1440 et 1920 px (25 cas) : aucun débordement horizontal, alignement Méthode / À propos / Contact et autres sections sur `--wrap-max`, quatre étapes sur une ligne dans le conteneur, liens de contact compacts. Contrôle : 8 cas échouent sur l'ancien CSS, 25 passent avec le correctif.

Totaux : vitest 59, e2e 171 (146 + 25), lint CSS et HTML 0 erreur.
