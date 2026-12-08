-- Devolve o próprio usuário se estiver livre; senão, o primeiro livre com número no fim.
create function public.free_username(p_user text) returns text
language sql stable security definer set search_path = '' as $$
  select candidate
  from (
    select n, lower(trim(p_user)) || case when n = 0 then '' else n::text end as candidate
    from generate_series(0, 99) as n
  ) as options
  where not exists (select 1 from auth.users where email = candidate || '@jiurat.invalid')
  order by n
  limit 1
$$;

grant execute on function public.free_username(text) to anon, authenticated;
