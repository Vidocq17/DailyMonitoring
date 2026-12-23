-- Règles retirées le 2026-12-23 (table d'une autre application, lisible publiquement).
-- À ne restaurer que si cette application en dépend ; préférer alors une connexion authentifiée.
create policy codes_select_anon on public.codes for select to anon using (true);
create policy codes_insert_anon on public.codes for insert to anon with check (true);
