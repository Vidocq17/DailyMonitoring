# Daily Monitoring

PWA Vue 3 + TypeScript (alimentation, musculation, course), stores Pinia, backend Supabase, cache localStorage hors ligne. Architecture, tables et stores : `WARP.md`.

- `npm run dev`, `npm run build`, `npm run format` (Prettier sur `src/`). Pas de suite de tests : vérifier avec `npm run build`.
- En cas d'échec réseau, les stores conservent les données locales : ne pas les vider.
- `.env` et `.env.yazio` contiennent des secrets : ne pas les afficher ni les committer.
- Avant de modifier une fonction ou un type partagé, rechercher ses usages dans `src/`.
