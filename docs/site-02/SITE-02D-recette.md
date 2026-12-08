# SITE-02D — Studio : checklist de recette

Issue #38. Base 28fb303. Aucun merge, aucune production, 02E non démarré.

## Périmètre
- Nouvelle page `/studio/` : trois publics (Entreprises, Collectivités, Particuliers).
- `/collectivites/` : une ligne ajoutée (fil d'Ariane Studio › Collectivités). Contenu, tarifs et URL inchangés.
- Navigation : Studio → `/studio/` ; `/#studio` conservé sur l'accueil.
- Sitemap, build (HTML_DIRS), PurgeCSS adaptés.

## Garde-fous
- Aucun nouveau tarif, TJM, disponibilité ni engagement.
- CTA principal `/votre-idee/?type=solution` ; aucun type 02E.
- Particuliers : aucune démonstration mariage vérifiable → non présentée, aucun lien.
- Contrats formulaire/serveur inchangés. Aucune soumission réelle.

## Checklist (propriétaire)
- [ ] `/studio/` : 1 h1, trois publics lisibles, visuels nets, nature de chaque référence indiquée
- [ ] Entreprises : lien Hub fonctionnel
- [ ] Collectivités : lien vers `/collectivites/`, aucun prix répété
- [ ] Particuliers : pas de démonstration inventée
- [ ] CTA « Parler de mon projet » → `/votre-idee/?type=solution`
- [ ] Menu : Studio actif sur `/studio/` ; `/#studio` toujours présent
- [ ] `/collectivites/` : fil d'Ariane, tarifs 1 490 / 3 490 inchangés
- [ ] Mobile 320/375/390 : pas de défilement horizontal, cibles ≥ 44 px
- [ ] Cohérence visuelle avec `/conseil/`

## Preuves automatiques
`tests/e2e/site-02d-studio.spec.js` : contenu, métadonnées, CTA, navigation, cohérence Conseil, fil d'Ariane, géométrie aux 6 largeurs (overflow-x neutralisé). Suite complète : 226 e2e, 59 unitaires, lint OK.
