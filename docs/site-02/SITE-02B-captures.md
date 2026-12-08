# SITE-02B-UX : visuels et provenance

## Captures réelles (à valider)
- **INDXONE Hub, suivi des missions** (hero) : `img/home/hub-missions-1120.webp` (≈32 Ko), version mobile portrait `hub-missions-mobile-390.webp` (≈16 Ko). Page « Vos missions » de hub.indxone.com/hub-app, projet d'exemple fourni par l'application (« Studio Nacre », « Projet d'exemple · non éditable »). Aucune donnée réelle saisie, aucun compte, navigateur isolé.
- **INDXONE Hub, pilotage financier** (portfolio) : `hub-finances-800.webp` (≈24 Ko), même projet d'exemple.
- **Démonstration communale** (portfolio) : `commune-illustration-800.webp` (≈18 Ko). **Composition originale IndxOne**, remplaçant la capture de mairies.indxone.com retirée (blason et photographie de tiers). Aucun blason, aucune photographie, aucune image externe : monogramme générique, dégradés et blocs CSS, polices du dépôt (SIL OFL). Source reproductible : `docs/site-02/captures/commune-illustration.html` et `render-commune.cjs`. Droits : œuvre propre à IndxOne. Alt : « sans blason ni photographie ».
- Alternatives non intégrées : `docs/site-02/captures-candidates/`. Scripts : `docs/site-02/captures/`.
- L'ancienne illustration Hub est supprimée.

## Réalisation issue de l'expérience salariée
Badge « Expérience salariée » ; « Réalisée comme référent IT salarié en PME industrielle, hors IndxOne ». Aucune capture ni donnée de l'employeur : composition typographique (Outils, Processus, Usages).

## Chiffres
« 30+ projets », « 5 ans » et « non audités par un tiers » sont retirés de l'accueil et de `/projets/`. Le bandeau de `/projets/` affiche désormais deux repères vérifiables : « 6 Réalisations présentées » (égal au nombre de cartes de la page) et « À distance : Aisne et Île-de-France sur site » (zone déjà publiée sur l'accueil). Le bloc inutilisé `corporate-proof` de `_includes/corporate-fr.html` (30+, 110, 5 ans) est supprimé.

## Libellé Studio
Particuliers : « Sites et solutions numériques pour vos projets personnels. » (validé par le propriétaire).

## Décisions maintenues
D7 : aucun prix sur l'accueil ; tarifs Collectivités sur leur page ; aucun TJM ni disponibilité.
