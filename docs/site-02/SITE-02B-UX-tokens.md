# SITE-02B-UX : jetons graphiques réutilisables (lots 02C à 02G)
Définis dans `css/variables.css` (bloc « SITE-02B-UX »). Les lots suivants les réutilisent, sans valeur codée en dur.

| Jeton | Valeur | Usage |
|---|---|---|
| `--surface-paper` | #FBF8F3 | fond de page et sections claires |
| `--surface-ivory` | #F3EBDF | sections alternées |
| `--surface-card` | #FFFFFF | cartes, visuels, objets surélevés |
| `--line-soft` | ink 10 % | filets et bordures |
| `--radius-card` | 24 px | cartes, visuels, menu mobile |
| `--radius-inner` | 14 px | petits objets |
| `--radius-full` | pilule | boutons, badges, nav |
| `--section-y` / `--section-x` | clamp 64 à 112 px / 20 à 56 px | rythme vertical et gouttière |
| `--wrap-max` | 1080 px | largeur de contenu |
| `--btn-h` | 44 px | hauteur minimale de toute cible |
| `--shadow-card` / `--shadow-float` / `--shadow-device` | voir fichier | carte, nav flottante, capture |
| `--glass-bg` | blanc 78 % | nav glass flottante (flou 14 px) |
| `--hero-wash` | lueur pêche unique | fond du hero |

Existants conservés (SITE-02A) : `--ink`, `--text-accent` #A24A27, `--text-on-dark`, `--cta-bright` (terracotta clair, réservé aux fonds sombres), polices auto-hébergées.

## Règles
- Surfaces : papier et ivoire en alternance ; blanc pour les cartes. Le sombre n'est utilisé que pour les captures et le pied de page.
- Boutons : primaire encre + blanc ; secondaire contour encre ; lien texte accent. Aucun blanc sur terracotta.
- Verre : uniquement la nav, clair, désactivé si `prefers-reduced-transparency`.
- Titres : DM Serif Display ; texte : Sora ; étiquettes en capitales espacées.
- Une capture réelle par page au maximum dans le hero, légendée « données fictives ».
Composants : `.h2b-btn`, `.h2b-card`, `.h2b-section`, `.h2b-section-ivory`, `.h2b-vis` (css/pages/home-v2.css).
