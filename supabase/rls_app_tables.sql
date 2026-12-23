-- Accès aux 4 tables réservé au compte marqué app_metadata.owner (non modifiable par l'utilisateur).
do $$
declare t text;
begin
  foreach t in array array['daily_monitoring','workout_weights','runs','yazio_daily'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists owner_all on public.%I', t);
    execute format($p$create policy owner_all on public.%I for all to authenticated
      using ((select auth.jwt() -> 'app_metadata' ->> 'owner') = 'true')
      with check ((select auth.jwt() -> 'app_metadata' ->> 'owner') = 'true')$p$, t);
  end loop;
end $$;
