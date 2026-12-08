-- Troca o código único do grupo por um código por membro, registrando quem convidou quem.
drop function public.join_group(text, text);
drop table public.group_code;

create function public.random_code() returns text
language sql volatile set search_path = '' as $$
  select upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))
$$;

alter table public.profiles
  add column belt text not null default 'branca'
    check (belt in ('branca', 'azul', 'roxa', 'marrom', 'preta')),
  add column invited_by uuid references public.profiles(id) on delete set null,
  add column invite_code text not null unique default public.random_code();

-- Ninguém lê o código dos outros: o app busca só o próprio, pela função.
revoke select on public.profiles from authenticated;
grant select (id, name, belt, invited_by, created_at) on public.profiles to authenticated;

create function public.my_invite_code() returns text
language sql stable security definer set search_path = '' as $$
  select invite_code from public.profiles where id = auth.uid()
$$;

create function public.new_invite_code() returns text
language sql volatile security definer set search_path = '' as $$
  update public.profiles set invite_code = public.random_code()
  where id = auth.uid() returning invite_code
$$;

-- A primeira conta do app entra sem convite.
create function public.needs_invite() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles)
$$;

create function public.invite_ok(p_code text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where invite_code = upper(trim(p_code)))
$$;

-- O perfil nasce junto com a conta; com convite inválido, a conta nem é criada.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  info jsonb := new.raw_user_meta_data;
  inviter uuid;
begin
  -- conta criada pelo painel do Supabase: fica sem perfil e sem acesso
  if coalesce(trim(info->>'name'), '') = '' then
    return new;
  end if;
  select id into inviter from public.profiles where invite_code = upper(trim(info->>'invite_code'));
  if inviter is null and public.needs_invite() then
    raise exception 'convite invalido';
  end if;
  insert into public.profiles (id, name, belt, invited_by)
  values (new.id, left(trim(info->>'name'), 30), coalesce(info->>'belt', 'branca'), inviter);
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

revoke execute on function public.my_invite_code(), public.new_invite_code() from public, anon;
grant execute on function public.my_invite_code(), public.new_invite_code() to authenticated;
grant execute on function public.needs_invite(), public.invite_ok(text) to anon, authenticated;
