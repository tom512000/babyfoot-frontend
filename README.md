# Babyfoot — front

React 19 + Vite, antd, Redux Toolkit / RTK Query. Consomme l'API [babyfoot-api](../babyfoot-api).

## Démarrage

```bash
npm install
npm run dev        # http://localhost:5173
```

ou avec Docker : `make up`.

L'adresse de l'API se règle dans `public/env.js` (lu au chargement de la page, modifiable sans rebuild) :

```js
window.__ENV__ = { API_URL: 'http://localhost:8000' };
```

## Production

`docker/Dockerfile.prod` construit le front et le sert avec Caddy (`docker/Caddyfile`), qui relaie aussi `/api` vers l'API : front et API partagent la même origine, et `env.js` y vaut `API_URL: ''`. L'image est construite par la stack de production de [babyfoot-api](../babyfoot-api#mise-en-production), qui attend ce dépôt cloné à côté du sien. Déployer : `git push origin main:prod`.

## Organisation

| Dossier | Rôle |
|---|---|
| `src/api/` | endpoints RTK Query par ressource, gestion du jeton et des erreurs |
| `src/store/` | store Redux et session (déduite du jeton JWT) |
| `src/types/api.ts` | types des réponses de l'API |
| `src/styles/tokens.css` | design tokens (couleurs, typo, rayons, ombres, breakpoints, motion) exposés en utilitaires Tailwind |
| `src/design/` | mêmes tokens côté TypeScript et thème antd |
| `src/components/ui/` | composants de base (boutons, badges, avatars, stats, états vides/erreur, skeletons) |
| `src/components/layout/` | coquille : barre basse mobile, sidebar à partir de 1024 px |
| `src/components/tournament/` | tournois : tableau, classement, rencontres, saisie des manches, équipes |
| `src/components/`, `src/pages/` | interface |

## Direction artistique

Thème sombre unique « Bold Competition » : Space Grotesk pour les titres et chiffres, Inter pour l'interface, accent vert électrique `#B7F34A` réservé aux actions et états actifs. Conception mobile-first, breakpoints `tablet` (768 px), `laptop` (1024 px) et `desktop` (1440 px). Les styles antd sont placés dans une couche CSS `antd` sous les utilitaires Tailwind : une classe utilitaire l'emporte toujours sur antd.

## Accès

- Anonyme : consultation (modes, rangs, matchs, classements, profils joueurs).
- Membre : connexion avec le code d'accès partagé, création de joueurs et saisie de matchs.
- Admin : identifiant + mot de passe, archivage et suppression de joueurs, images des modes.

## Scripts

```bash
npm run build      # vérification TypeScript + build
npm run lint
npm run format
```
