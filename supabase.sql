-- =====================================================================
-- GAMER MASTER — base de données Supabase
-- À coller en entier dans Supabase > SQL Editor > New query > Run
-- (tu peux le relancer sans danger, il ne casse rien)
-- =====================================================================

-- ---------- Tables ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  pseudo text not null,
  lang text not null default 'fr' check (lang in ('fr','en')),
  role text not null default 'player' check (role in ('player','operator')),
  banned_until timestamptz,
  ban_reason text,
  last_game text,
  created_at timestamptz not null default now()
);
create unique index if not exists profiles_pseudo_lower on public.profiles (lower(pseudo));

-- indice / question + réponse pour "mot de passe oublié"
alter table public.profiles add column if not exists hint text;
alter table public.profiles add column if not exists hint_answer text;

create table if not exists public.settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb
);
insert into public.settings (key, value) values ('maintenance', '{"on": false}')
on conflict (key) do nothing;

create table if not exists public.links (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('site','page')),
  name text not null,
  description text not null default '',
  url text,
  slug text unique,
  files jsonb not null default '[]'::jsonb,
  available boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.tips (
  id uuid primary key default gen_random_uuid(),
  lang text not null default 'HTML',
  title text not null,
  body text not null default '',
  code text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.clicks (
  id uuid primary key default gen_random_uuid(),
  link_id uuid references public.links(id) on delete cascade,
  user_id uuid,
  pseudo text,
  ok boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.scores (
  game text not null,
  user_id uuid not null,
  pseudo text not null,
  score numeric not null,
  updated_at timestamptz not null default now(),
  primary key (game, user_id)
);

-- ---------- Création du profil à l'inscription ----------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare p text;
begin
  p := coalesce(new.raw_user_meta_data->>'pseudo', split_part(new.email, '@', 1));
  if p !~ '^[A-Za-z0-9_-]{3,20}$' then
    raise exception 'pseudo invalide';
  end if;
  insert into public.profiles (id, pseudo, lang)
  values (new.id, p, case when new.raw_user_meta_data->>'lang' = 'en' then 'en' else 'fr' end);
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------- Qui est opérateur ? ----------
create or replace function public.is_operator()
returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'operator');
$$;

-- ---------- Sécurité (RLS) ----------
alter table public.profiles enable row level security;
alter table public.settings enable row level security;
alter table public.links    enable row level security;
alter table public.tips     enable row level security;
alter table public.clicks   enable row level security;
alter table public.scores   enable row level security;

drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_operator());

drop policy if exists settings_select on public.settings;
create policy settings_select on public.settings for select to anon, authenticated using (true);
drop policy if exists settings_write on public.settings;
create policy settings_write on public.settings for all to authenticated
  using (public.is_operator()) with check (public.is_operator());

drop policy if exists links_select on public.links;
create policy links_select on public.links for select to anon, authenticated using (true);
drop policy if exists links_write on public.links;
create policy links_write on public.links for all to authenticated
  using (public.is_operator()) with check (public.is_operator());

drop policy if exists tips_select on public.tips;
create policy tips_select on public.tips for select to authenticated using (true);
drop policy if exists tips_write on public.tips;
create policy tips_write on public.tips for all to authenticated
  using (public.is_operator()) with check (public.is_operator());

drop policy if exists clicks_select on public.clicks;
create policy clicks_select on public.clicks for select to authenticated using (public.is_operator());

drop policy if exists scores_select on public.scores;
create policy scores_select on public.scores for select to authenticated using (true);

-- ---------- Fonctions appelées par le site ----------
create or replace function public.submit_score(g text, s numeric)
returns void language plpgsql security definer set search_path = public as $$
declare p public.profiles;
begin
  select * into p from public.profiles where id = auth.uid();
  if p.id is null then raise exception 'non connecté'; end if;
  if p.banned_until is not null and p.banned_until > now() then raise exception 'banni'; end if;
  if g not in ('snake', 'monster') then raise exception 'jeu inconnu'; end if;
  if s < 0 or s > 100000 then raise exception 'score invalide'; end if;
  insert into public.scores (game, user_id, pseudo, score)
  values (g, p.id, p.pseudo, s)
  on conflict (game, user_id) do update
    set score = excluded.score, pseudo = excluded.pseudo, updated_at = now()
    where excluded.score > public.scores.score;
end $$;

create or replace function public.set_last_game(g text)
returns void language sql security definer set search_path = public as $$
  update public.profiles set last_game = g where id = auth.uid();
$$;

create or replace function public.set_lang(l text)
returns void language sql security definer set search_path = public as $$
  update public.profiles set lang = case when l = 'en' then 'en' else 'fr' end where id = auth.uid();
$$;

create or replace function public.set_hint(h text, a text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'non connecté'; end if;
  h := btrim(coalesce(h, '')); a := btrim(coalesce(a, ''));
  if char_length(h) < 1 or char_length(h) > 160 then raise exception 'indice invalide'; end if;
  if char_length(a) < 1 or char_length(a) > 160 then raise exception 'réponse invalide'; end if;
  update public.profiles set hint = h, hint_answer = a where id = auth.uid();
end $$;

-- appelées depuis "Mot de passe oublié ?" (donc sans être connecté)
create or replace function public.get_hint(p text)
returns text language sql security definer stable set search_path = public as $$
  select hint from public.profiles where lower(pseudo) = lower(p) limit 1;
$$;
create or replace function public.get_hint_answer(p text)
returns text language sql security definer stable set search_path = public as $$
  select hint_answer from public.profiles where lower(pseudo) = lower(p) limit 1;
$$;
grant execute on function public.get_hint(text), public.get_hint_answer(text) to anon, authenticated;

create or replace function public.track_click(lid uuid, is_ok boolean)
returns void language plpgsql security definer set search_path = public as $$
declare p public.profiles;
begin
  select * into p from public.profiles where id = auth.uid();
  if p.id is null then return; end if;
  insert into public.clicks (link_id, user_id, pseudo, ok) values (lid, p.id, p.pseudo, is_ok);
end $$;

create or replace function public.ban_user(uid uuid, hours int, reason text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_operator() then raise exception 'interdit'; end if;
  if uid = auth.uid() then raise exception 'tu ne peux pas te bannir'; end if;
  update public.profiles
     set banned_until = now() + (hours || ' hours')::interval, ban_reason = nullif(reason, '')
   where id = uid;
end $$;

create or replace function public.unban_user(uid uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_operator() then raise exception 'interdit'; end if;
  update public.profiles set banned_until = null, ban_reason = null where id = uid;
end $$;

-- ---------- Stockage des pages web (fichiers HTML) ----------
insert into storage.buckets (id, name, public) values ('pages', 'pages', true)
on conflict (id) do nothing;

drop policy if exists pages_read on storage.objects;
create policy pages_read on storage.objects for select using (bucket_id = 'pages');
drop policy if exists pages_insert on storage.objects;
create policy pages_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'pages' and public.is_operator());
drop policy if exists pages_update on storage.objects;
create policy pages_update on storage.objects for update to authenticated
  using (bucket_id = 'pages' and public.is_operator());
drop policy if exists pages_delete on storage.objects;
create policy pages_delete on storage.objects for delete to authenticated
  using (bucket_id = 'pages' and public.is_operator());

-- =====================================================================
-- APRÈS avoir créé ton compte Noln_mry sur le site (avec le mot de passe
-- opérateur), lance cette ligne (à part) pour devenir opérateur :
--
--   update public.profiles set role = 'operator' where lower(pseudo) = 'noln_mry';
--
-- =====================================================================
