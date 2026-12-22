-- 0002_community: communities, memberships, posts, comments, reactions, media

create table public.communities (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references cities(id) on delete cascade,
  type text not null default 'city' check (type in ('city','topic','business')),
  name_i18n jsonb not null,
  description_i18n jsonb not null default '{}'::jsonb,
  status text not null default 'active' check (status in ('active','paused','archived')),
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (city_id, type)
);
create trigger communities_updated_at before update on communities
  for each row execute function set_updated_at();

create table public.community_memberships (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references communities(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('member','moderator')),
  status text not null default 'active'
    check (status in ('active','left','removed','banned')),
  joined_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index community_memberships_active_uniq
  on community_memberships (community_id, user_id) where status = 'active';
create index community_memberships_user_idx on community_memberships (user_id, status);
create index community_memberships_community_idx on community_memberships (community_id, status);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references communities(id) on delete cascade,
  author_id uuid references profiles(id) on delete set null,
  title_i18n jsonb not null default '{}'::jsonb,
  body_i18n jsonb not null,
  type text not null default 'discussion'
    check (type in ('general','announcement','question','discussion','story','recommendation','update','job','housing','event')),
  status text not null default 'published'
    check (status in ('published','pending','removed','hidden')),
  removed_at timestamptz,
  removed_by uuid references profiles(id),
  comment_count int not null default 0,
  reaction_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger posts_updated_at before update on posts
  for each row execute function set_updated_at();
create index posts_feed_idx on posts (community_id, status, created_at desc);
create index posts_author_idx on posts (author_id, created_at desc);
create index posts_type_idx on posts (type, status, created_at desc);
create index posts_body_trgm on posts using gin
  ((body_i18n->>'en') gin_trgm_ops, (body_i18n->>'am') gin_trgm_ops);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts(id) on delete cascade,
  parent_id uuid references comments(id) on delete cascade,
  author_id uuid references profiles(id) on delete set null,
  body_i18n jsonb not null,
  status text not null default 'published'
    check (status in ('published','removed')),
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger comments_updated_at before update on comments
  for each row execute function set_updated_at();
create index comments_post_idx on comments (post_id, created_at);
create index comments_parent_idx on comments (parent_id);

create table public.reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references posts(id) on delete cascade,
  comment_id uuid references comments(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  type text not null default 'like' check (type in ('like','celebrate','support')),
  created_at timestamptz not null default now(),
  check (num_nonnulls(post_id, comment_id) = 1)
);
create unique index reactions_post_uniq on reactions (user_id, post_id) where post_id is not null;
create unique index reactions_comment_uniq on reactions (user_id, comment_id) where comment_id is not null;
create index reactions_post_idx on reactions (post_id);
create index reactions_comment_idx on reactions (comment_id);

-- counter maintenance
create or replace function public.bump_post_counters()
returns trigger language plpgsql security definer
set search_path = public as $$
declare
  v_post uuid;
  v_delta int;
begin
  if tg_op = 'INSERT' then
    v_post := new.post_id; v_delta := 1;
  elsif tg_op = 'DELETE' then
    v_post := old.post_id; v_delta := -1;
  else
    return new;
  end if;
  if v_post is not null then
    update posts set reaction_count = greatest(0, reaction_count + v_delta)
    where id = v_post;
  end if;
  return coalesce(new, old);
end $$;

create trigger reactions_count
  after insert or delete on reactions
  for each row execute function bump_post_counters();

create table public.post_media (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts(id) on delete cascade,
  storage_bucket text not null default 'post-media',
  storage_path text not null,
  kind text not null default 'image' check (kind in ('image','video')),
  width int,
  height int,
  sort_order int not null default 0,
  moderation_status text not null default 'pending'
    check (moderation_status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create index post_media_post_idx on post_media (post_id, sort_order);

-- ---------- RLS ----------

alter table communities enable row level security;
alter table community_memberships enable row level security;
alter table posts enable row level security;
alter table comments enable row level security;
alter table reactions enable row level security;
alter table post_media enable row level security;

create policy communities_public_read on communities
  for select to anon, authenticated
  using (status = 'active');
create policy communities_staff_write on communities
  for all to authenticated using (is_admin()) with check (is_admin());

create policy memberships_select on community_memberships
  for select to authenticated using (true);
create policy memberships_join_self on community_memberships
  for insert to authenticated
  with check (user_id = auth.uid() and status = 'active' and role = 'member');
create policy memberships_leave_self on community_memberships
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and status in ('left','active'));
create policy memberships_staff on community_memberships
  for all to authenticated using (is_admin()) with check (is_admin());

create policy posts_public_read on posts
  for select to anon, authenticated
  using (status = 'published');
create policy posts_member_write on posts
  for insert to authenticated
  with check (
    author_id = auth.uid()
    and status = 'published'
    and is_community_member(community_id)
  );
create policy posts_author_update on posts
  for update to authenticated
  using (author_id = auth.uid() and status = 'published')
  with check (author_id = auth.uid() and status in ('published','pending'));
create policy posts_author_delete on posts
  for delete to authenticated
  using (author_id = auth.uid());
create policy posts_staff on posts
  for all to authenticated using (is_admin()) with check (is_admin());

create policy comments_public_read on comments
  for select to anon, authenticated
  using (
    status = 'published'
    and exists (
      select 1 from posts p
      where p.id = comments.post_id and p.status = 'published'
    )
  );
create policy comments_member_write on comments
  for insert to authenticated
  with check (
    author_id = auth.uid()
    and status = 'published'
    and exists (
      select 1 from posts p
      where p.id = post_id and p.status = 'published'
        and is_community_member(p.community_id)
    )
  );
create policy comments_author_update on comments
  for update to authenticated
  using (author_id = auth.uid() and status = 'published')
  with check (author_id = auth.uid());
create policy comments_author_delete on comments
  for delete to authenticated using (author_id = auth.uid());
create policy comments_staff on comments
  for all to authenticated using (is_admin()) with check (is_admin());

create policy reactions_select on reactions
  for select to authenticated using (true);
create policy reactions_own_write on reactions
  for insert to authenticated
  with check (user_id = auth.uid());
create policy reactions_own_delete on reactions
  for delete to authenticated using (user_id = auth.uid());
create policy reactions_staff on reactions
  for all to authenticated using (is_admin()) with check (is_admin());

create policy post_media_public_read on post_media
  for select to anon, authenticated
  using (moderation_status = 'approved');
create policy post_media_author_read on post_media
  for select to authenticated
  using (
    exists (
      select 1 from posts p
      where p.id = post_id and p.author_id = auth.uid()
    )
  );
create policy post_media_own_write on post_media
  for insert to authenticated
  with check (
    exists (
      select 1 from posts p
      where p.id = post_id and p.author_id = auth.uid()
    )
  );
create policy post_media_own_delete on post_media
  for delete to authenticated
  using (
    exists (
      select 1 from posts p
      where p.id = post_id and p.author_id = auth.uid()
    )
  );
create policy post_media_staff on post_media
  for all to authenticated using (is_admin()) with check (is_admin());
