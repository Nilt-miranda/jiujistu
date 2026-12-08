-- Quem se cadastra pelo app só vira membro se souber o código do grupo.
-- A tabela não tem política nenhuma: o app não consegue ler o código.
create table public.group_code (
  code text primary key check (length(code) >= 8)
);
alter table public.group_code enable row level security;
revoke all on public.group_code from anon, authenticated;

create function public.join_group(p_code text, p_name text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists (select 1 from public.group_code where code = p_code) then
    return false;
  end if;
  insert into public.profiles (id, name)
  values (auth.uid(), nullif(left(trim(p_name), 30), ''))
  on conflict (id) do nothing;
  return true;
end $$;

revoke execute on function public.join_group(text, text) from public, anon;
grant execute on function public.join_group(text, text) to authenticated;
