-- 0004_housing_communication_moderation

-- ---------- housing ----------

create table public.housing_listings (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references profiles(id) on delete set null,
  city_id uuid references cities(id) on delete set null,
  kind text not null default 'rent'
    check (kind in ('rent','sale','room','shared')),
  title_i18n jsonb not null,
  description_i18n jsonb not null,
  price_amount numeric(12,2),
  price_currency char(3),
  bedrooms int check (bedrooms is null or bedrooms >= 0),
  address_hint text,
  lat double precision,
  lng double precision,
  photos text[] not null default '{}',
  status text not null default 'open'
    check (status in ('open','occupied','closed','removed')),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger housing_listings_updated_at before update on housing_listings
  for each row execute function set_updated_at();
create index housing_listings_feed_idx on housing_listings (city_id, status, created_at desc);
create index housing_listings_search_idx on housing_listings using gin
  ((title_i18n->>'en') gin_trgm_ops, (description_i18n->>'en') gin_trgm_ops);

create table public.housing_applications (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references housing_listings(id) on delete cascade,
  applicant_id uuid not null references profiles(id) on delete cascade,
  message_i18n jsonb not null default '{}'::jsonb,
  status text not null default 'sent'
    check (status in ('sent','viewed','accepted','declined','withdrawn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (listing_id, applicant_id)
);
create trigger housing_applications_updated_at before update on housing_applications
  for each row execute function set_updated_at();
create index housing_applications_listing_idx on housing_applications (listing_id, status);
create index housing_applications_applicant_idx on housing_applications (applicant_id, created_at desc);

-- ---------- communication ----------

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'direct'
    check (type in ('direct','group','city','support')),
  name_i18n jsonb not null default '{}'::jsonb,
  city_id uuid references cities(id) on delete set null,
  created_by uuid references profiles(id) on delete set null,
  last_message_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger conversations_updated_at before update on conversations
  for each row execute function set_updated_at();
create index conversations_city_idx on conversations (city_id, type);

create table public.conversation_members (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('member','admin')),
  last_read_at timestamptz,
  muted_until timestamptz,
  status text not null default 'active'
    check (status in ('active','left','removed')),
  joined_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (conversation_id, user_id)
);
create index conversation_members_user_idx on conversation_members (user_id, status);
create trigger conversation_members_updated_at before update on conversation_members
  for each row execute function set_updated_at();

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  sender_id uuid references profiles(id) on delete set null,
  body_i18n jsonb not null,
  kind text not null default 'text' check (kind in ('text','image','system')),
  media_path text,
  reply_to uuid references messages(id) on delete set null,
  edited_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);
create index messages_conversation_idx on messages (conversation_id, created_at desc, id desc);
create index messages_sender_idx on messages (sender_id, created_at desc);

create or replace function public.touch_conversation()
returns trigger language plpgsql security definer
set search_path = public as $$
begin
  update conversations set last_message_at = new.created_at
  where id = new.conversation_id;
  return new;
end $$;
create trigger messages_touch_conversation
  after insert on messages
  for each row execute function touch_conversation();

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  type text not null,
  actor_id uuid references profiles(id) on delete set null,
  entity_type text,
  entity_id uuid,
  payload jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_inbox_idx on notifications (user_id, read_at nulls first, created_at desc);

-- ---------- moderation ----------

create table public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references profiles(id) on delete cascade,
  target_type text not null
    check (target_type in ('post','comment','message','user','business','housing','job','event','promotion')),
  target_id uuid not null,
  reason text not null
    check (reason in ('harassment','hate_speech','spam','scam','privacy','illegal','other')),
  details text,
  status text not null default 'open'
    check (status in ('open','reviewing','actioned','dismissed','escalated')),
  assigned_to uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index content_reports_open_uniq
  on content_reports (reporter_id, target_type, target_id)
  where status in ('open','reviewing');
create index content_reports_queue_idx on content_reports (status, created_at);
create trigger content_reports_updated_at before update on content_reports
  for each row execute function set_updated_at();

create table public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  report_id uuid references content_reports(id) on delete set null,
  actor_id uuid not null references profiles(id),
  action text not null
    check (action in ('warn','remove_content','restrict_user','suspend','ban','dismiss')),
  target_type text,
  target_id uuid,
  reason text,
  created_at timestamptz not null default now()
);
create index moderation_actions_report_idx on moderation_actions (report_id, created_at desc);

-- ---------- RLS ----------

alter table housing_listings enable row level security;
alter table housing_applications enable row level security;
alter table conversations enable row level security;
alter table conversation_members enable row level security;
alter table messages enable row level security;
alter table notifications enable row level security;
alter table content_reports enable row level security;
alter table moderation_actions enable row level security;

-- housing
create policy housing_public_read on housing_listings
  for select to anon, authenticated using (status = 'open');
create policy housing_author_all on housing_listings
  for all to authenticated
  using (author_id = auth.uid())
  with check (author_id = auth.uid() and status <> 'removed');
create policy housing_staff on housing_listings
  for all to authenticated using (is_admin()) with check (is_admin());

create policy housing_apps_applicant on housing_applications
  for select to authenticated using (applicant_id = auth.uid());
create policy housing_apps_insert_own on housing_applications
  for insert to authenticated
  with check (applicant_id = auth.uid() and status = 'sent');
create policy housing_apps_applicant_update on housing_applications
  for update to authenticated
  using (applicant_id = auth.uid())
  with check (applicant_id = auth.uid() and status = 'withdrawn');
create policy housing_apps_author_read on housing_applications
  for select to authenticated
  using (
    exists (
      select 1 from housing_listings h
      where h.id = listing_id and h.author_id = auth.uid()
    )
  );
create policy housing_apps_author_update on housing_applications
  for update to authenticated
  using (
    exists (
      select 1 from housing_listings h
      where h.id = listing_id and h.author_id = auth.uid()
    )
  );
create policy housing_apps_staff on housing_applications
  for all to authenticated using (is_admin()) with check (is_admin());

-- conversations: members only
create policy conversations_member_read on conversations
  for select to authenticated using (is_conversation_member(id));
create policy conversations_member_create on conversations
  for insert to authenticated
  with check (created_by = auth.uid() and type in ('direct','group'));
create policy conversations_staff on conversations
  for all to authenticated using (is_admin()) with check (is_admin());

create policy conv_members_select on conversation_members
  for select to authenticated
  using (user_id = auth.uid() or is_conversation_member(conversation_id));
create policy conv_members_insert on conversation_members
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from conversations c
      where c.id = conversation_id and c.created_by = auth.uid()
    )
  );
create policy conv_members_update_self on conversation_members
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and status in ('active','left'));
-- members may only change read/mute/status columns — role & identity are immutable
revoke update on conversation_members from authenticated, anon;
grant update (last_read_at, muted_until, status) on conversation_members to authenticated;
create or replace function public.is_conversation_admin(p_conversation_id uuid)
returns boolean language sql stable security definer
set search_path = public as $$
  select exists (
    select 1 from conversation_members
    where conversation_id = p_conversation_id
      and user_id = auth.uid()
      and role = 'admin'
      and status = 'active'
  )
$$;

create policy conv_members_admin on conversation_members
  for all to authenticated
  using (is_conversation_admin(conversation_id));
create policy conv_members_staff on conversation_members
  for all to authenticated using (is_admin()) with check (is_admin());

-- messages: conversation members only; no body updates (tombstone via deleted_at)
create policy messages_member_read on messages
  for select to authenticated
  using (is_conversation_member(conversation_id) and deleted_at is null);
create policy messages_member_insert on messages
  for insert to authenticated
  with check (
    sender_id = auth.uid()
    and is_conversation_member(conversation_id)
  );
create policy messages_sender_delete on messages
  for delete to authenticated using (sender_id = auth.uid());
create policy messages_sender_tombstone on messages
  for update to authenticated
  using (sender_id = auth.uid())
  with check (sender_id = auth.uid());
create policy messages_staff on messages
  for all to authenticated using (is_admin()) with check (is_admin());
-- body is never editable: only tombstone/edit-marker columns are writable
revoke update on messages from authenticated, anon;
grant update (deleted_at, edited_at) on messages to authenticated;

-- notifications: owner only
create policy notifications_own on notifications
  for select to authenticated using (user_id = auth.uid());
create policy notifications_mark_read on notifications
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
-- inserts happen via service role / security-definer functions only

-- moderation
create policy reports_insert_own on content_reports
  for insert to authenticated
  with check (reporter_id = auth.uid() and status = 'open');
create policy reports_own_read on content_reports
  for select to authenticated using (reporter_id = auth.uid());
create policy reports_staff on content_reports
  for all to authenticated
  using (has_role('moderator') or has_role('admin'))
  with check (has_role('moderator') or has_role('admin'));

create policy mod_actions_staff on moderation_actions
  for select to authenticated
  using (has_role('moderator') or has_role('admin'));
create policy mod_actions_staff_insert on moderation_actions
  for insert to authenticated
  with check (has_role('moderator') or has_role('admin') and actor_id = auth.uid());
revoke update, delete on moderation_actions from authenticated, anon;
revoke update, delete on audit_logs from authenticated, anon;

-- ---------- phase 11: messaging helpers & notification triggers ----------

-- find-or-create a direct conversation between auth.uid() and p_user
create or replace function public.get_or_create_direct_conversation(p_user uuid)
returns uuid language plpgsql security definer
set search_path = public as $$
declare
  v_id uuid;
begin
  if p_user is null or p_user = auth.uid() then
    raise exception 'invalid recipient';
  end if;
  if not exists (select 1 from profiles where id = p_user and deleted_at is null) then
    raise exception 'user not found';
  end if;

  select c.id into v_id
  from conversations c
  join conversation_members a
    on a.conversation_id = c.id and a.user_id = auth.uid() and a.status = 'active'
  join conversation_members b
    on b.conversation_id = c.id and b.user_id = p_user and b.status = 'active'
  where c.type = 'direct'
  limit 1;
  if v_id is not null then
    return v_id;
  end if;

  insert into conversations (type, created_by)
  values ('direct', auth.uid())
  returning id into v_id;
  insert into conversation_members (conversation_id, user_id, role) values
    (v_id, auth.uid(), 'admin'),
    (v_id, p_user, 'member');
  return v_id;
end $$;
grant execute on function public.get_or_create_direct_conversation(uuid) to authenticated;

-- unread message counts per conversation for the current user
create or replace function public.my_conversation_unread()
returns table(conversation_id uuid, unread_count bigint)
language sql stable security definer
set search_path = public as $$
  select m.conversation_id, count(*)::bigint as unread_count
  from messages m
  join conversation_members cm
    on cm.conversation_id = m.conversation_id
   and cm.user_id = auth.uid()
   and cm.status = 'active'
  where m.sender_id is distinct from auth.uid()
    and m.deleted_at is null
    and (cm.last_read_at is null or m.created_at > cm.last_read_at)
  group by m.conversation_id;
$$;
grant execute on function public.my_conversation_unread() to authenticated;

-- staff may insert announcements broadcast to a user (admin tooling)
create policy notifications_staff_insert on notifications
  for insert to authenticated
  with check (is_admin() and user_id <> auth.uid());

-- notify conversation members (except sender) of a new message
create or replace function public.notify_new_message()
returns trigger language plpgsql security definer
set search_path = public as $$
begin
  insert into notifications (user_id, type, actor_id, entity_type, entity_id, payload)
  select cm.user_id, 'message', new.sender_id, 'conversation', new.conversation_id,
         jsonb_build_object('conversation_id', new.conversation_id)
  from conversation_members cm
  where cm.conversation_id = new.conversation_id
    and cm.status = 'active'
    and cm.user_id is distinct from new.sender_id;
  return new;
end $$;
create trigger messages_notify
  after insert on messages
  for each row execute function notify_new_message();

-- notify candidate when an application status changes
create or replace function public.notify_application_status()
returns trigger language plpgsql security definer
set search_path = public as $$
begin
  if new.status is distinct from old.status then
    insert into notifications (user_id, type, actor_id, entity_type, entity_id, payload)
    values (new.candidate_id, 'job_application', auth.uid(), 'job_application',
            new.id, jsonb_build_object('job_id', new.job_id, 'status', new.status));
  end if;
  return new;
end $$;
create trigger job_applications_notify
  after update on job_applications
  for each row execute function notify_application_status();

-- notify post author of new comments (not own comments, not replies to self)
create or replace function public.notify_new_comment()
returns trigger language plpgsql security definer
set search_path = public as $$
declare
  v_author uuid;
begin
  select author_id into v_author from posts where id = new.post_id;
  if v_author is not null and v_author is distinct from new.author_id then
    insert into notifications (user_id, type, actor_id, entity_type, entity_id, payload)
    values (v_author, 'community', new.author_id, 'post', new.post_id,
            jsonb_build_object('post_id', new.post_id, 'comment_id', new.id));
  end if;
  return new;
end $$;
create trigger comments_notify
  after insert on comments
  for each row execute function notify_new_comment();

-- notify event organizer of new registrations
create or replace function public.notify_event_registration()
returns trigger language plpgsql security definer
set search_path = public as $$
declare
  v_org uuid;
begin
  if new.status = 'registered' then
    select organizer_id into v_org from events where id = new.event_id;
    if v_org is not null and v_org is distinct from new.user_id then
      insert into notifications (user_id, type, actor_id, entity_type, entity_id, payload)
      values (v_org, 'event', new.user_id, 'event', new.event_id,
              jsonb_build_object('event_id', new.event_id));
    end if;
  end if;
  return new;
end $$;
create trigger event_registrations_notify
  after insert on event_registrations
  for each row execute function notify_event_registration();
