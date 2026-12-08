create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  workout_date date not null,
  workout_time time not null,
  modalities text[] not null,
  training_type text,
  rolls smallint, -- quantidade de rolás (só no Jiu-Jitsu)
  academy text,
  photo_url text not null, -- caminho do arquivo no Storage (bucket privado)
  created_at timestamptz not null default now(),
  constraint modalities_validas check (
    modalities in (array['JIU_JITSU'], array['MUSCULACAO'], array['JIU_JITSU','MUSCULACAO'])
  ),
  constraint tipo_valido check (training_type in ('GI','NO_GI')),
  constraint rolas_validos check (rolls between 0 and 50),
  constraint tipo_e_rolas_so_no_jiu check (
    ('JIU_JITSU' = any(modalities)) = (training_type is not null)
    and ('JIU_JITSU' = any(modalities)) = (rolls is not null)),
  constraint foto_na_pasta_do_dono check (photo_url like user_id::text || '/%')
);

create index workouts_data_idx on public.workouts (workout_date desc, workout_time desc);

-- Só quem tem profile (criado pelo administrador) é membro do app.
create function public.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid())
$$;

alter table public.profiles enable row level security;
alter table public.workouts enable row level security;

-- Projetos novos do Supabase não liberam tabelas novas sozinhos.
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.workouts to authenticated;
grant execute on function public.is_member() to authenticated;

create policy "membros leem perfis" on public.profiles
  for select to authenticated using (public.is_member());

create policy "membros leem treinos" on public.workouts
  for select to authenticated using (public.is_member());
create policy "cria o proprio" on public.workouts
  for insert to authenticated with check (public.is_member() and user_id = auth.uid());
create policy "edita o proprio" on public.workouts
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "exclui o proprio" on public.workouts
  for delete to authenticated using (user_id = auth.uid());

-- Fotos: bucket privado, caminho {user_id}/{workout_id}/{arquivo}
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('jiu-rat-photos', 'jiu-rat-photos', false, 5242880, array['image/jpeg','image/png','image/webp']);

create policy "membros veem fotos" on storage.objects
  for select to authenticated using (bucket_id = 'jiu-rat-photos' and public.is_member());
create policy "envia na propria pasta" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'jiu-rat-photos' and public.is_member()
    and (storage.foldername(name))[1] = auth.uid()::text);
create policy "apaga da propria pasta" on storage.objects
  for delete to authenticated using (
    bucket_id = 'jiu-rat-photos' and (storage.foldername(name))[1] = auth.uid()::text);
