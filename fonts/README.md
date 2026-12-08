# Polices auto-hébergées

| Fichier | Famille | Source | Version | Licence | SHA-256 |
|---|---|---|---|---|---|
| `sora-latin-var-5.3.1.woff2` | Sora (variable 300–700) | `@fontsource-variable/sora` | 5.3.1 | SIL OFL 1.1 (`OFL-Sora.txt`) | `fa26406e…5a7f` |
| `dm-serif-display-latin-400-5.3.1.woff2` | DM Serif Display 400 | `@fontsource/dm-serif-display` | 5.3.1 | SIL OFL 1.1 (`OFL-DM-Serif-Display.txt`) | `fdf61e20…160a` |
| `dm-serif-display-latin-400-italic-5.3.1.woff2` | DM Serif Display 400 italique | idem | 5.3.1 | idem | `ed8b2916…2df` |

- Sous-ensemble **latin** : couvre tout le français (àâäçéèêëîïôöùûüÿœæ + majuscules, « » ’ € – — …). Seul `Ÿ` (U+0178) est absent : repli système.
- Obtenus via `npm pack` temporaire (aucune dépendance ajoutée). Poids total : ≈ 83 Ko.
- Mise à jour : nouveau fichier versionné + `css/fonts.css` + `<link rel="preload">` des head. Ne jamais modifier un fichier existant (cache `immutable` 1 an).
- Préchargés : Sora + DM Serif 400 (l'italique charge à la demande).
