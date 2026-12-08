-- Cada membro pode trocar a própria faixa, e nenhuma outra coluna do perfil.
revoke update on public.profiles from anon, authenticated;
grant update (belt) on public.profiles to authenticated;

create policy "troca a propria faixa" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
