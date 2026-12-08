-- Foto de perfil, guardada no mesmo bucket privado, em {user_id}/avatar/.
alter table public.profiles
  add column avatar_path text check (avatar_path like id::text || '/avatar/%');

grant select (avatar_path) on public.profiles to authenticated;

-- Cada membro edita só a própria faixa e a própria foto.
-- (funciona com ou sem o 0005 já aplicado)
revoke update on public.profiles from anon, authenticated;
grant update (belt, avatar_path) on public.profiles to authenticated;

drop policy if exists "troca a propria faixa" on public.profiles;
create policy "edita o proprio perfil" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
