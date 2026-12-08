# SITE-02F — Événements de mesure (Plausible)

Aucun nouvel abonnement, traceur ni script tiers. Seul le script Plausible déjà présent (`https://plausible.io/js/script.js`, `data-domain="indxone.com"`) est utilisé. Le script maison `js/analytics.js` (première partie) appelle `window.plausible()`.

## État constaté avant le lot
- Pages vues automatiques uniquement : aucun événement personnalisé n'existait.
- `/produits/` ne chargeait pas le script de mesure (corrigé).
- Aucune distinction entre visibilité, intention et conversion.

## Trois niveaux de mesure
| Niveau | Mesure | Source |
|---|---|---|
| Visibilité | Pages vues, sources | Script Plausible existant (automatique) |
| Intention | `CTA Contact`, `Parcours Demarre`, `Recapitulatif Atteint` | `js/analytics.js`, `js/votre-idee.js` |
| Conversion réelle | `Demande Envoyee` | Uniquement après réponse serveur `ok: true` (ni simulation, ni échec, ni repli) |

La page `/merci/` n'est pas un objectif de conversion : elle reste accessible directement. Ne pas créer d'objectif « page vue » sur `/merci/`.

## Événements (liste fermée)
| Événement | Déclencheur | Propriétés |
|---|---|---|
| `CTA Contact` | Clic sur un lien interne vers `/votre-idee/` | `page` (chemin de la page source), `type`, `offre` |
| `Parcours Demarre` | Premier passage valide de l'étape 1 à l'étape 2 (une fois par chargement) | `type` |
| `Recapitulatif Atteint` | Affichage du récapitulatif | `type` |
| `Demande Envoyee` | Envoi confirmé par le serveur, juste avant la redirection vers `/merci/` | `type` |

Valeurs autorisées : `type` ∈ pilotage, besoin, solution, processus, mariage, site, application, activite, idee_floue, collectivite ; `offre` ∈ autre, cadrage_si, diagnostic_si, collectivites ; `page` : chemin (`/[a-z0-9-/]*`) sinon `autre`. Toute autre valeur est supprimée.

## Garanties
- Aucune donnée personnelle : ni nom, email, téléphone, texte saisi, identifiant de soumission, ni contenu du brouillon, ni paramètre d'URL libre.
- Hors production (`deploy-preview-*`, localhost, tout hôte autre que `indxone.com` / `www.indxone.com`) : aucun événement personnalisé n'est émis.
- Simulation Preview, échec réseau, réponse `fallback` : aucun `Demande Envoyee`.
- Si Plausible est absent ou bloqué : les événements sont ignorés ; la redirection vers `/merci/` n'est jamais bloquée (repli à 800 ms au plus).
- La CSP n'est pas modifiée (`script-src` et `connect-src` n'autorisent que `'self'` et `plausible.io`).

## Compatibilité avec la documentation officielle Plausible
Source lue : <https://plausible.io/docs/custom-event-goals> (08/12/2026).
- Appel manuel : `plausible('Nom', { props: {...}, callback: fn })` : conforme (`props`, `callback`).
- Les événements personnalisés comptent dans les pages vues facturables : volume volontairement faible (4 événements, un par action utilisateur).
- Chaque événement doit exister comme objectif (« goal ») dans le compte Plausible.

## Prérequis externes, NON réalisés dans ce lot
Aucune configuration externe n'a été modifiée. À faire par le propriétaire dans Plausible :
1. Créer les objectifs `CTA Contact`, `Parcours Demarre`, `Recapitulatif Atteint`, `Demande Envoyee`.
2. Déclarer les propriétés personnalisées `page`, `type`, `offre` si l'on veut les voir dans les rapports (à vérifier dans la documentation « custom props » du compte).
3. Recommandé : restreindre les noms d'hôte autorisés à `indxone.com`. Le script existant, présent sur les Previews, envoie sinon les pages vues des Previews avec `data-domain="indxone.com"` (comportement antérieur, non modifié ici).

Tant que les objectifs n'existent pas, l'envoi ne produit pas de rapport : capacité non vérifiable en production dans ce lot, documentée plutôt que supposée.
