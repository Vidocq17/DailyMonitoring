# Bilan dashboard — Yazio + entraînements (design court)

**Intent.** Une vue unique dans DailyMonitoring qui croise les données Yazio (poids, alimentation, hydratation, pas, jeûne) et les entraînements existants, avec illustration des exercices et zones musculaires travaillées.

**Approches considérées.** A: nouvelle vue dans DailyMonitoring + sync Yazio → Supabase (choisie — stack déjà déployée). B: app séparée (doublon). C: page statique locale (pas mobile). L'utilisateur a choisi A.

**Données Yazio.** Pas d'API publique. Script `scripts/yazio_sync.py` (Python stdlib uniquement, zéro dépendance — pip bloqué en session, et de toute façon plus simple) qui se connecte à l'API privée v15 (`yzapi.yazio.com`, OAuth password grant, client_id/secret publics documentés par saganos/yazio_public_api), récupère par jour : items consommés (+ fiches produits pour kcal/macros, cache local), eau, pas (via /user/exercises), poids, et upsert dans la table Supabase `yazio_daily` via REST. Jeûne : endpoint non documenté — le script tente, sinon colonne nulle (fallback : rien, la saisie manuelle continue dans l'app). Lancement manuel : `python3 scripts/yazio_sync.py --days 30`, credentials dans `.env.yazio` (gitignoré).

**Table `yazio_daily`** (projet Supabase "Daily Monitoring") : date PK, kcal, glucides, lipides, proteines, eau_ml, pas, poids, jeune_heures (nullable), synced_at.

**UI.** Nouvelle route `/bilan` + item nav "Bilan". Vue `Bilan.vue` : navigation par jour ; cartes kcal/macros/eau/pas/poids/jeûne (source yazio_daily, fallback daily_monitoring) ; entraînements du jour depuis `workout_weights` ; par exercice, illustration (images free-exercise-db via raw.githubusercontent) + muscles primaires/secondaires ; silhouette SVG avant/arrière (`MuscleMap.vue`) qui surligne les zones travaillées du jour. Mapping statique `src/data/exerciseVisuals.ts` (clé exercice → image + muscles).

**Non-goals.** Pas de synchro automatique cron (manuel d'abord), pas d'auth Yazio stockée côté client, pas de refonte des vues existantes.

**Risques.** API Yazio privée peut casser sans préavis. RLS désactivé sur les tables existantes (préexistant, signalé à l'utilisateur).

**Laissé au builder.** Détail du SVG, style des cartes (suivre Homepage.vue), granularité musculaire (slugs free-exercise-db).
