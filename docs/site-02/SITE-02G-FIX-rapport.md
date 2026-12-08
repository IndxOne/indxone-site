# SITE-02G-FIX — Rapport des corrections (3 P2 de la revue)

Base : `5ce2c677bc304f3ac4fb4d88dafed97303b1643b`. PR #45, issue #44.
Nature : **auto-vérification par l'auteur du correctif.** Elle n'est pas une revue indépendante. Le nouveau candidat doit être soumis à Codex dans une session distincte.
Inchangé : `netlify/functions/**`, `docs/submission-contract.md`, `_redirects`, `package-lock.json` (diff vide contre la base).

## P2-1 — Re-soumission après échec

**Défaut (reproduit avant correction) :** après un échec Netlify Forms (502, état serveur `failed`), modifier la demande puis la renvoyer avec le même `submission_id` donnait un 409 « Identifiant déjà utilisé pour une autre demande », indéfiniment.

**Correction (client uniquement, `js/votre-idee.js`) :**

| Dernier résultat pour l'identifiant | Classe | Modification du contenu ensuite |
|---|---|---|
| 502 avec exactement `Erreur de transmission. Réessayez.` (état serveur `failed`) | `failed` (confirmé) | **nouvel UUID v4**, persisté dans le brouillon |
| Erreur réseau / délai, 502 « Transmission à vérifier… », 409 (en cours ou autre demande), 5xx, réponse non JSON | `unknown` (ambigu) | **identifiant conservé**, jamais de rotation |
| 400/403/413/415 (rejet avant toute livraison) | `rejected` | inchangé, aucun état mémorisé |
| Simulation Preview | `simulated` | inchangé, aucun état mémorisé |
| Succès | `sent` | brouillon supprimé |

Règles : retry **identique** après `failed` → même UUID (idempotence et déduplication serveur intactes). Rotation uniquement si le dernier état est `failed` **et** l'empreinte du contenu (hors horodatages et identifiant, miroir de l'identité serveur) a changé. Un échec confirmé suivi d'un retry ambigu redevient `unknown`. L'état survit au rechargement (clés `attempt_fp` / `attempt_outcome` du brouillon, validées à la lecture ; un brouillon altéré ou un UUID invalide n'ouvre jamais de rotation). Le message d'échec confirmé est comparé à la chaîne serveur exacte : si le serveur la change, la rotation cesse (sens sûr). Sur 409 « autre demande », le message ajoute « Contactez contact@indxone.com avant un nouvel envoi. » ; aucun nouvel envoi n'est fait automatiquement.
Limite : la classe « échec confirmé » repose sur la classification serveur existante (`failed` = refus de Netlify Forms) ; elle n'est pas observable autrement depuis le client sans modifier le contrat serveur.

**Tests :** `tests/unit/idea-resubmit-02g.test.js` (19 : échecs confirmés, retries identiques, modifications, rechargements, ambigus × 5 cas, 400, simulation, brouillons altérés, cohérence des messages client/serveur) ; contrôle de non-vacuité : 4 tests échouent sur l'ancien client. `tests/e2e/site-02g-fix-resubmit.spec.js` (navigateur réel, réseau intercepté, aucun envoi réel).

## P2-2 — Politique de confidentialité (`politique-confidentialite.html`)

- Google Fonts retiré des sous-traitants ; mention que les polices sont servies depuis `indxone.com`.
- Nouveau bloc « Formulaire guidé » : champs collectés, consentement horodaté, page d'origine/référent/langue, transmission via fonction du site puis Netlify Forms, enregistrement technique anti-doublon (identifiant, empreinte, état, date ; sans les champs saisis ; aucune purge automatique programmée).
- Nouveau bloc « Brouillon enregistré dans votre navigateur » : contenu réel, absence du consentement, absence de transmission avant envoi, **aucune expiration automatique**, suppression automatique après envoi réussi, conservation après échec, suppression manuelle par effacement des données du site, absence de bouton dédié.
- Date de révision : « Décembre 2026 ».
- Aucune durée nouvelle, aucune garantie ou conformité RGPD affirmée ; renvoi à la section 5 existante pour les demandes reçues. Test : aucune durée chiffrée ajoutée.
- À arbitrer par le propriétaire (non modifié ici) : définition d'une expiration du brouillon, durée de l'enregistrement anti-doublon, base légale du stockage local.

## P2-3 — CSP

- `netlify.toml` : `script-src 'self' https://plausible.io;` (retrait de `'unsafe-inline'` sur `script-src` **uniquement** ; `style-src 'unsafe-inline'` et les autres directives inchangés, vérifiés par test).
- `tests/e2e/site-02g-fix-csp.spec.js` (15) : `dist` servi avec la CSP réelle du dépôt ; 12 pages sans violation (`securitypolicyviolation`) ni erreur console ; scripts du site actifs ; JSON-LD lisible ; parcours complet du formulaire avec simulation ; contrôle négatif prouvant qu'un script inline est bien bloqué.
- `tests/unit/quality-02g-fix.test.js` : aucun script inline exécutable, aucun `on*=`, aucun `javascript:` dans les pages construites ; seule source externe `plausible.io/js/script.js`.
- Plausible : aucun nouvel abonnement, aucune modification de configuration, aucun nouveau traceur.

## Artefact : README exclus

`scripts/build.js` ne copie plus les `README*` des dossiers d'actifs (`dist/fonts/README.md` retiré). Les licences `fonts/OFL-Sora.txt` et `fonts/OFL-DM-Serif-Display.txt` et les trois `.woff2` restent publiés (testé). Le README reste dans les sources.

## Preuves locales (Node 22, hors CI)

`npm run lint` OK ; unitaires **172/172** ; e2e **423/423** sans retry (407 d'avant + 16). Preview et CI Node 24 : voir la PR.
