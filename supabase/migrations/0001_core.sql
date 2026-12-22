-- 0001_core: extensions, helpers, identity, cities, audit

create extension if not exists pg_trgm;
create extension if not exists citext;
create extension if not exists pgcrypto;

-- ---------- helpers ----------

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create or replace function public.auth_uid()
returns uuid language sql stable as $$
  select auth.uid()
$$;

create or replace function public.has_role(p_role text)
returns boolean language sql stable security definer
set search_path = public as $$
  select exists (
    select 1 from user_roles
    where user_id = auth.uid() and role = p_role
  )
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer
set search_path = public as $$
  select has_role('admin') or has_role('moderator')
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer
set search_path = public as $$
  select has_role('admin')
$$;

create or replace function public.community_role(p_community_id uuid)
returns text language sql stable security definer
set search_path = public as $$
  select role from community_memberships
  where community_id = p_community_id
    and user_id = auth.uid()
    and status = 'active'
  limit 1
$$;

create or replace function public.is_community_member(p_community_id uuid)
returns boolean language sql stable security definer
set search_path = public as $$
  select community_role(p_community_id) is not null
$$;

create or replace function public.owns_company(p_company_id uuid)
returns boolean language sql stable security definer
set search_path = public as $$
  select exists (
    select 1 from company_memberships
    where company_id = p_company_id
      and user_id = auth.uid()
      and status = 'active'
      and role in ('owner','recruiter')
  )
$$;

create or replace function public.is_conversation_member(p_conversation_id uuid)
returns boolean language sql stable security definer
set search_path = public as $$
  select exists (
    select 1 from conversation_members
    where conversation_id = p_conversation_id
      and user_id = auth.uid()
      and status = 'active'
  )
$$;

-- ---------- profiles ----------

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  username citext unique,
  avatar_path text,
  bio_i18n jsonb not null default '{}'::jsonb,
  phone_e164 text,
  primary_city_id uuid,
  account_type text not null default 'personal'
    check (account_type in ('personal','business')),
  onboarding_state text not null default 'new'
    check (onboarding_state in ('new','city_selected','complete')),
  is_verified boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_updated_at before update on profiles
  for each row execute function set_updated_at();
create index profiles_username_idx on profiles (username);
create index profiles_city_idx on profiles (primary_city_id);
create index profiles_active_idx on profiles (created_at desc) where deleted_at is null;

-- public view: non-sensitive fields only; intentionally bypasses profiles RLS
-- (view owner rights) so members can see each other's public identity.
create or replace view public.public_profiles as
select id, display_name, username, avatar_path, bio_i18n,
       primary_city_id, account_type, is_verified, created_at
from profiles
where deleted_at is null;

grant select on public.public_profiles to anon, authenticated;

-- ---------- roles & settings ----------

create table public.user_roles (
  user_id uuid not null references profiles(id) on delete cascade,
  role text not null check (role in ('member','business_owner','employer','moderator','admin')),
  granted_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

create table public.admin_roles (
  user_id uuid not null references profiles(id) on delete cascade,
  scope text not null check (scope in ('moderation','cities','businesses','admin')),
  granted_by uuid references profiles(id),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (user_id, scope)
);

create or replace function public.has_admin_scope(p_scope text)
returns boolean language sql stable security definer
set search_path = public as $$
  select exists (
    select 1 from admin_roles
    where user_id = auth.uid()
      and scope in (p_scope, 'admin')
      and (expires_at is null or expires_at > now())
  )
$$;

create table public.user_settings (
  user_id uuid primary key references profiles(id) on delete cascade,
  locale text not null default 'en' check (locale in ('en','am')),
  notifications jsonb not null default '{}'::jsonb,
  privacy jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create trigger user_settings_updated_at before update on user_settings
  for each row execute function set_updated_at();

-- ---------- cities ----------

create table public.cities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_i18n jsonb not null,
  country text not null,
  region text not null,
  status text not null default 'coming_soon'
    check (status in ('active','coming_soon','paused')),
  whatsapp_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger cities_updated_at before update on cities
  for each row execute function set_updated_at();
create index cities_status_idx on cities (status, sort_order);
create index cities_name_trgm on cities using gin ((name_i18n->>'en') gin_trgm_ops);

alter table profiles drop constraint if exists profiles_primary_city_fk;
alter table profiles
  add constraint profiles_primary_city_fk
  foreign key (primary_city_id) references cities(id);

-- ---------- audit ----------

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references profiles(id),
  action text not null,
  entity_type text,
  entity_id uuid,
  before jsonb,
  after jsonb,
  ip inet,
  created_at timestamptz not null default now()
);
create index audit_logs_entity_idx on audit_logs (entity_type, entity_id, created_at desc);
create index audit_logs_actor_idx on audit_logs (actor_id, created_at desc);

-- ---------- RLS: identity ----------

alter table profiles enable row level security;
alter table user_roles enable row level security;
alter table admin_roles enable row level security;
alter table user_settings enable row level security;
alter table cities enable row level security;
alter table audit_logs enable row level security;

create policy profiles_select_own_or_staff on profiles
  for select to authenticated
  using (id = auth.uid() or is_admin());
create policy profiles_update_own on profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());
create policy profiles_insert_own on profiles
  for insert to authenticated
  with check (id = auth.uid());

-- sensitive columns are not client-writable; service role / admin API only
revoke update (account_type, is_verified, deleted_at) on profiles from authenticated;
revoke insert (is_verified) on profiles from authenticated;

create policy user_roles_select_own on user_roles
  for select to authenticated using (user_id = auth.uid());
-- no insert/update/delete policies: service role only

create policy admin_roles_select_own on admin_roles
  for select to authenticated using (user_id = auth.uid());

create policy user_settings_all_own on user_settings
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy cities_public_read on cities
  for select to anon, authenticated using (true);
-- staff writes via service role / admin API only

create policy audit_logs_staff_read on audit_logs
  for select to authenticated using (is_staff());

-- auto-create profile + member role on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer
set search_path = public as $$
begin
  insert into profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name',''));
  insert into user_roles (user_id, role) values (new.id, 'member');
  insert into user_settings (user_id) values (new.id);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
