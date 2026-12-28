# ALAYA Design

Site vitrine et commande pour ALAYA Design (Nabeul) : chaises de bureau, gaming et pièces de rechange. Proposition, pas encore approuvée par la marque : les pages sont en `noindex`.

Astro (pages statiques), TypeScript sans framework, three.js chargé seulement au premier geste sur la chaise 3D.

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # dist/
npm run offline    # dist-hors-ligne/ : s'ouvre d'un double-clic
npm run check      # types
npm run e2e        # après build et offline ; CHROMIUM=/chemin pour un autre navigateur
```

| À changer | Où |
| --- | --- |
| Prix, textes, mesures, coloris | `src/data/chaises.ts` (`prix: null` affiche « Prix sur demande ») |
| Téléphone, liens | `src/config.ts` |
| Couleurs, typographie | `src/styles.css` |
| Photos | `photos/`, puis `npm run photos` |
| Chaise 3D | `src/client/3d/`, puis `npm run posters` pour refaire les images fixes |

**Mise en ligne.** Cloudflare Pages : commande `npm run build`, dossier `dist`. Le dépôt peut rester privé. Une fois la marque d'accord, construire avec `PUBLIC_EN_LIGNE=1` pour laisser Google indexer le site, et `PUBLIC_SITE_URL` pour l'adresse.

Les points à valider avec la marque sont dans [docs/A-CONFIRMER.md](docs/A-CONFIRMER.md).
