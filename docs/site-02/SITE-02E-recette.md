# SITE-02E — Contact guidé : checklist de recette

Issue #40. Base 4acb019. Aucun envoi réel, merge, production ni démarrage de SITE-02F.

## Périmètre
- `/votre-idee/` : neuf types contractuels (pilotage, besoin, solution, processus, mariage, site, application, activite, idee_floue). Quatre étapes et moteur actuels conservés.
- Étape 1 : quatre choix principaux ; bouton « Mon besoin est autre chose » (aria-expanded) ouvre cinq choix compacts.
- Questions contextualisées par type (titre, objectif, contexte) ; champs facultatifs indiqués.
- Préremplissage `?type=` (neuf valeurs + alias historique `collectivite`) et `?offre=` (autre, cadrage_si, diagnostic_si, collectivites).
- Fichiers modifiés : `votre-idee/index.html`, `js/votre-idee.js`, `css/pages/votre-idee.css` + tests. Serveur, `docs/submission-contract.md` : zéro changement.

## Priorité URL / brouillon (liste fermée, testée)
1. Valeur inconnue : aucune sélection nouvelle, aucune alerte.
2. Aucun brouillon, ou brouillon issu seulement d'un lien (`url_seeded`) : le lien s'applique.
3. Brouillon saisi par l'utilisateur, même choix : rien ne change.
4. Brouillon saisi, choix différent : brouillon conservé, bandeau « Votre brouillon est conservé » et bouton explicite « Utiliser ce choix ». Le texte saisi n'est jamais effacé.
5. Le préremplissage collectivité ne remplit que des champs vides.
6. Une offre laissée par un lien précédent est réinitialisée à « autre » quand un nouveau lien remplace un brouillon issu d'un lien (correctif post-recette).
7. `url_seeded` est un drapeau local du brouillon, absent du payload. Anciens brouillons (sans drapeau) traités comme saisis par l'utilisateur.

## Invariants vérifiés
UUID et `started_at` conservés ; `created_at` régénéré ; consentement jamais restauré ni stocké ; honeypot jamais stocké ; simulation Preview sans fausse confirmation ; payload de chaque type validé par `validatePayload` du serveur ; aucune nouvelle dépendance ni collecte.

## Checklist (propriétaire)
- [ ] Étape 1 : quatre choix visibles, « autre chose » déploie cinq choix, tout au clavier
- [ ] Focus clavier visible sur radios et boutons
- [ ] Chaque type : titre, question d'objectif et de contexte adaptés ; « (facultatif) » affiché
- [ ] `/votre-idee/?type=mariage` (et site, application, activite, idee_floue) présélectionne et ouvre la liste
- [ ] Liens Accueil, Conseil, Studio, Collectivités : présélection inchangée
- [ ] Brouillon saisi puis lien différent : brouillon conservé, bandeau, bouton
- [ ] `?type=inconnu` : rien de présélectionné
- [ ] Récapitulatif correct ; envoi Preview : « aucun envoi effectué », pas de redirection
- [ ] Mobile 320/375/390 : une colonne, pas de défilement horizontal, cibles ≥ 44 px

## Preuves automatiques
`tests/unit/idea-02e.test.js` (39) ; `tests/e2e/site-02e-contact.spec.js` (27, envois interceptés) ; suite : 98 unitaires, 253 e2e, lint OK.

## Limites connues
- Le focus initial sur le titre d'étape 1 (historique) affiche un cadre au chargement : non modifié.
- Studio et Conseil conservent leurs liens existants (`solution`, `pilotage`) ; liens vers les nouveaux types non ajoutés (hors périmètre).
