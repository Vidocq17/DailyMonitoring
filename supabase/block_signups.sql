-- Ferme les inscriptions au niveau de la base (appliqué le 2026-12-23).
-- Bloque aussi « Add user » dans le dashboard : pour créer un compte, faire d'abord
--   drop trigger block_new_users on auth.users;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create or replace function private.block_new_users() returns trigger language plpgsql as $$
begin
  raise exception 'Inscriptions fermées';
end $$;
grant usage on schema private to supabase_auth_admin;
drop trigger if exists block_new_users on auth.users;
create trigger block_new_users before insert on auth.users for each row execute function private.block_new_users();
