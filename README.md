# DailyMonitoring

Suivi quotidien de l'alimentation et de l'entraînement (musculation, course), avec un bilan et des graphiques.

Vue 3 · Vite · Supabase · PrimeVue · Tailwind · PWA

## Fonctionnalités

- Bilan (page d'accueil), saisie diète / course / séances, graphiques et historique
- Synchronisation des données Yazio vers Supabase (`scripts/yazio_sync.py`)
- Serveur MCP (`mcp/`) pour accéder aux données depuis un assistant IA

## Démarrage

Prérequis : Node `^20.19` ou `>=22.12`.

```sh
npm install
npm run dev      # développement
npm run build    # production
```

`.env` : `VITE_SUPABASE_URL`, `VITE_SUPABASE_KEY`.
`.env.local` : `OWNER_EMAIL`, `OWNER_PASSWORD` (serveur MCP et sync ; les RLS n'autorisent que ce compte).

## Synchronisation Yazio

Créer `.env.yazio` avec `YAZIO_EMAIL` et `YAZIO_PASSWORD`, puis :

```sh
python3 scripts/yazio_sync.py --days 30
```

L'API Yazio utilisée est privée et non officielle : elle peut casser sans préavis.
