-- 0006_admin

-- ---------- platform settings ----------

create table public.platform_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger platform_settings_updated_at before update on platform_settings
  for each row execute function set_updated_at();
alter table platform_settings enable row level security;

-- admins may read all role assignments (writes remain RPC-only)
create policy user_roles_staff_read on user_roles
  for select to authenticated using (has_role('admin'));
create policy admin_roles_staff_read on admin_roles
  for select to authenticated using (has_role('admin'));

create policy platform_settings_admin on platform_settings
  for all to authenticated
  using (has_role('admin'))
  with check (has_role('admin'));

-- ---------- guarded admin RPCs (security definer, admin role only) ----------

create or replace function public.admin_set_user_role(
  p_user_id uuid,
  p_role text,
  p_grant boolean
)
returns void language plpgsql security definer
set search_path = public as $$
begin
  if not has_role('admin') then
    raise exception 'forbidden';
  end if;
  if p_user_id = auth.uid() then
    raise exception 'cannot modify own roles';
  end if;
  if p_role not in ('member','business_owner','employer','moderator','admin') then
    raise exception 'invalid role';
  end if;
  if p_grant then
    insert into user_roles (user_id, role)
    values (p_user_id, p_role)
    on conflict (user_id, role) do nothing;
  else
    delete from user_roles
    where user_id = p_user_id and role = p_role;
  end if;
end $$;
grant execute on function public.admin_set_user_role(uuid, text, boolean) to authenticated;

create or replace function public.admin_set_admin_scope(
  p_user_id uuid,
  p_scope text,
  p_expires timestamptz,
  p_grant boolean
)
returns void language plpgsql security definer
set search_path = public as $$
begin
  if not has_role('admin') then
    raise exception 'forbidden';
  end if;
  if p_user_id = auth.uid() then
    raise exception 'cannot modify own scopes';
  end if;
  if p_scope not in ('moderation','cities','businesses','admin') then
    raise exception 'invalid scope';
  end if;
  if p_grant then
    insert into admin_roles (user_id, scope, expires_at)
    values (p_user_id, p_scope, p_expires)
    on conflict (user_id, scope) do update set expires_at = excluded.expires_at;
  else
    delete from admin_roles
    where user_id = p_user_id and scope = p_scope;
  end if;
end $$;
grant execute on function public.admin_set_admin_scope(uuid, text, timestamptz, boolean) to authenticated;

create or replace function public.admin_audit(
  p_action text,
  p_entity_type text,
  p_entity_id uuid,
  p_before jsonb default null,
  p_after jsonb default null
)
returns void language plpgsql security definer
set search_path = public as $$
begin
  if not has_role('admin') then
    raise exception 'forbidden';
  end if;
  insert into audit_logs (actor_id, action, entity_type, entity_id, before, after)
  values (auth.uid(), p_action, p_entity_type, p_entity_id, p_before, p_after);
end $$;
grant execute on function public.admin_audit(text, text, uuid, jsonb, jsonb) to authenticated;

create or replace function public.admin_set_platform_setting(
  p_key text,
  p_value jsonb
)
returns void language plpgsql security definer
set search_path = public as $$
begin
  if not has_role('admin') then
    raise exception 'forbidden';
  end if;
  insert into platform_settings (key, value, updated_by)
  values (p_key, p_value, auth.uid())
  on conflict (key) do update
    set value = excluded.value, updated_by = excluded.updated_by;
end $$;
grant execute on function public.admin_set_platform_setting(text, jsonb) to authenticated;
