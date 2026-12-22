-- 0003_jobs_events_business: employment, events, business modules

-- ---------- employment ----------

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name_i18n jsonb not null,
  slug text not null unique,
  website text,
  logo_path text,
  description_i18n jsonb not null default '{}'::jsonb,
  owner_id uuid references profiles(id) on delete set null,
  status text not null default 'unverified'
    check (status in ('active','unverified','suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger companies_updated_at before update on companies
  for each row execute function set_updated_at();
create index companies_status_idx on companies (status, created_at desc);
create index companies_name_trgm on companies using gin ((name_i18n->>'en') gin_trgm_ops);

create table public.company_memberships (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','recruiter','member')),
  status text not null default 'active'
    check (status in ('active','left','removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, user_id)
);
create unique index company_memberships_one_owner
  on company_memberships (company_id)
  where role = 'owner' and status = 'active';
create index company_memberships_user_idx on company_memberships (user_id, status);
create trigger company_memberships_updated_at before update on company_memberships
  for each row execute function set_updated_at();

create table public.job_listings (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  posted_by uuid references profiles(id) on delete set null,
  title_i18n jsonb not null,
  description_i18n jsonb not null,
  location_i18n jsonb not null default '{}'::jsonb,
  requirements_i18n jsonb not null default '{}'::jsonb,
  type text not null default 'full_time'
    check (type in ('full_time','part_time','contract','internship')),
  work_mode text not null default 'onsite'
    check (work_mode in ('onsite','remote','hybrid')),
  salary_min bigint,
  salary_max bigint,
  salary_currency char(3) not null default 'USD',
  status text not null default 'draft'
    check (status in ('draft','open','paused','closed','removed')),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger job_listings_updated_at before update on job_listings
  for each row execute function set_updated_at();
create index job_listings_feed_idx on job_listings (status, created_at desc);
create index job_listings_company_idx on job_listings (company_id, status);
create index job_listings_search_idx on job_listings using gin
  ((title_i18n->>'en') gin_trgm_ops, (description_i18n->>'en') gin_trgm_ops);
create index job_listings_filters_idx on job_listings (status, type, work_mode, created_at desc);

create table public.saved_jobs (
  user_id uuid not null references profiles(id) on delete cascade,
  job_id uuid not null references job_listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, job_id)
);
create index saved_jobs_user_idx on saved_jobs (user_id, created_at desc);

create table public.candidate_profiles (
  user_id uuid primary key references profiles(id) on delete cascade,
  headline_i18n jsonb not null default '{}'::jsonb,
  skills text[] not null default '{}',
  experience_i18n jsonb not null default '{}'::jsonb,
  resume_path text,
  visibility text not null default 'private'
    check (visibility in ('private','members','public')),
  updated_at timestamptz not null default now()
);
create trigger candidate_profiles_updated_at before update on candidate_profiles
  for each row execute function set_updated_at();

create table public.job_applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references job_listings(id) on delete cascade,
  candidate_id uuid not null references candidate_profiles(user_id) on delete cascade,
  cover_note_i18n jsonb not null default '{}'::jsonb,
  status text not null default 'submitted'
    check (status in ('submitted','reviewing','shortlisted','rejected','hired','withdrawn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (job_id, candidate_id)
);
create trigger job_applications_updated_at before update on job_applications
  for each row execute function set_updated_at();
create index job_applications_job_idx on job_applications (job_id, status);
create index job_applications_candidate_idx on job_applications (candidate_id, created_at desc);

create table public.hiring_records (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  candidate_id uuid references profiles(id) on delete set null,
  job_id uuid references job_listings(id) on delete set null,
  role_title_i18n jsonb not null,
  start_date date,
  end_date date,
  status text not null default 'active'
    check (status in ('active','ended','disputed')),
  verified_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger hiring_records_updated_at before update on hiring_records
  for each row execute function set_updated_at();
create index hiring_records_company_idx on hiring_records (company_id, status);
create index hiring_records_candidate_idx on hiring_records (candidate_id);

-- ---------- events ----------

create table public.event_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_i18n jsonb not null,
  icon text
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references event_categories(id) on delete set null,
  city_id uuid references cities(id) on delete set null,
  organizer_id uuid references profiles(id) on delete set null,
  title_i18n jsonb not null,
  description_i18n jsonb not null,
  starts_at timestamptz,
  ends_at timestamptz,
  venue_i18n jsonb not null default '{}'::jsonb,
  cover_path text,
  is_online boolean not null default false,
  capacity int check (capacity is null or capacity > 0),
  status text not null default 'draft'
    check (status in ('draft','published','cancelled','completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger events_updated_at before update on events
  for each row execute function set_updated_at();
create index events_feed_idx on events (status, starts_at);
create index events_city_idx on events (city_id, starts_at);
create index events_search_idx on events using gin
  ((title_i18n->>'en') gin_trgm_ops, (description_i18n->>'en') gin_trgm_ops);

create table public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  status text not null default 'registered'
    check (status in ('registered','waitlisted','cancelled','attended','no_show')),
  checked_in_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (event_id, user_id)
);
create trigger event_registrations_updated_at before update on event_registrations
  for each row execute function set_updated_at();
create index event_registrations_event_idx on event_registrations (event_id, status);

-- public-safe attendee counts (registration rows themselves are private per RLS)
create view public.event_attendee_counts
with (security_invoker = false) as
select event_id,
       count(*) filter (where status in ('registered','attended')) as registered_count
from public.event_registrations
group by event_id;
grant select on public.event_attendee_counts to anon, authenticated;

-- capacity guard
create or replace function public.check_event_capacity()
returns trigger language plpgsql security definer
set search_path = public as $$
declare
  v_capacity int;
  v_count int;
  v_check boolean := false;
begin
  if tg_op = 'INSERT' and new.status = 'registered' then
    v_check := true;
  elsif tg_op = 'UPDATE' and new.status = 'registered'
        and old.status <> 'registered' then
    v_check := true;
  end if;
  if v_check then
    select capacity into v_capacity from events where id = new.event_id;
    if v_capacity is not null then
      select count(*) into v_count from event_registrations
      where event_id = new.event_id and status = 'registered'
        and id <> new.id;
      if v_count >= v_capacity then
        new.status := 'waitlisted';
      end if;
    end if;
  end if;
  return new;
end $$;
create trigger event_registrations_capacity
  before insert or update on event_registrations
  for each row execute function check_event_capacity();

-- ---------- business ----------

create table public.business_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_i18n jsonb not null
);

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  category_id uuid references business_categories(id) on delete set null,
  city_id uuid references cities(id) on delete set null,
  name_i18n jsonb not null,
  slug text not null unique,
  description_i18n jsonb not null default '{}'::jsonb,
  phone text,
  website text,
  logo_path text,
  cover_path text,
  status text not null default 'pending'
    check (status in ('pending','active','suspended','closed')),
  verified_at timestamptz,
  verification_doc_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger businesses_updated_at before update on businesses
  for each row execute function set_updated_at();

-- owners cannot self-verify: non-staff may never transition a business to 'active'
create or replace function public.prevent_business_self_verify()
returns trigger language plpgsql security definer
set search_path = public as $$
begin
  if not is_admin() then
    if tg_op = 'INSERT' and new.status = 'active' then
      new.status := 'pending';
    elsif tg_op = 'UPDATE' and new.status is distinct from old.status
          and new.status = 'active' and old.status <> 'active' then
      new.status := old.status;
    end if;
  end if;
  return new;
end $$;
create trigger businesses_no_self_verify
  before insert or update on businesses
  for each row execute function prevent_business_self_verify();
create index businesses_status_idx on businesses (status, city_id);
create index businesses_owner_idx on businesses (owner_id);
create index businesses_search_idx on businesses using gin
  ((name_i18n->>'en') gin_trgm_ops);

create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  title_i18n jsonb not null,
  body_i18n jsonb not null,
  media_path text,
  kind text not null default 'announcement'
    check (kind in ('offer','announcement','service_ad','product')),
  placement text,
  starts_at timestamptz,
  ends_at timestamptz,
  status text not null default 'draft'
    check (status in ('draft','active','paused','ended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger promotions_updated_at before update on promotions
  for each row execute function set_updated_at();
create index promotions_feed_idx on promotions (status, starts_at, ends_at);

create table public.advertisements (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  campaign_name text not null,
  creative_path text,
  targeting jsonb not null default '{}'::jsonb,
  budget_cents bigint,
  impressions bigint not null default 0,
  clicks bigint not null default 0,
  status text not null default 'draft'
    check (status in ('draft','active','paused','ended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger advertisements_updated_at before update on advertisements
  for each row execute function set_updated_at();

-- ---------- RLS ----------

alter table companies enable row level security;
alter table company_memberships enable row level security;
alter table job_listings enable row level security;
alter table candidate_profiles enable row level security;
alter table job_applications enable row level security;
alter table hiring_records enable row level security;
alter table saved_jobs enable row level security;
alter table event_categories enable row level security;
alter table events enable row level security;
alter table event_registrations enable row level security;
alter table business_categories enable row level security;
alter table businesses enable row level security;
alter table promotions enable row level security;
alter table advertisements enable row level security;

-- employment
create policy companies_public_read on companies
  for select to anon, authenticated using (status = 'active');
create policy companies_member_read on companies
  for select to authenticated using (owns_company(id) or owner_id = auth.uid());
create policy companies_owner_write on companies
  for insert to authenticated with check (owner_id = auth.uid());
create policy companies_staff on companies
  for all to authenticated using (is_admin()) with check (is_admin());

create policy company_memberships_select on company_memberships
  for select to authenticated using (true);
create policy company_memberships_owner_manage on company_memberships
  for all to authenticated
  using (owns_company(company_id))
  with check (owns_company(company_id) and role <> 'owner');
create policy company_memberships_self_leave on company_memberships
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and status in ('left','active') and role <> 'owner');
-- bootstrap: company creator becomes owner
create policy company_memberships_bootstrap_owner on company_memberships
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and role = 'owner'
    and exists (
      select 1 from companies c
      where c.id = company_id and c.owner_id = auth.uid()
    )
  );
create policy company_memberships_staff on company_memberships
  for all to authenticated using (is_admin()) with check (is_admin());

create policy job_listings_public_read on job_listings
  for select to anon, authenticated using (status = 'open');
create policy job_listings_company_read on job_listings
  for select to authenticated using (owns_company(company_id));
create policy job_listings_company_write on job_listings
  for insert to authenticated
  with check (owns_company(company_id) and posted_by = auth.uid());
create policy job_listings_company_update on job_listings
  for update to authenticated
  using (owns_company(company_id))
  with check (owns_company(company_id));
create policy job_listings_staff on job_listings
  for all to authenticated using (is_admin()) with check (is_admin());

create policy candidate_profiles_own on candidate_profiles
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
create policy candidate_profiles_public_read on candidate_profiles
  for select to anon, authenticated using (visibility = 'public');
-- employers may view profiles of candidates who applied to their jobs
create policy candidate_profiles_employer_read on candidate_profiles
  for select to authenticated
  using (
    exists (
      select 1 from job_applications ja
      join job_listings j on j.id = ja.job_id
      where ja.candidate_id = candidate_profiles.user_id
        and owns_company(j.company_id)
    )
  );

create policy job_applications_candidate on job_applications
  for select to authenticated using (candidate_id = auth.uid());
create policy job_applications_company_read on job_applications
  for select to authenticated
  using (
    exists (
      select 1 from job_listings j
      where j.id = job_applications.job_id
        and owns_company(j.company_id)
    )
  );
create policy job_applications_insert_own on job_applications
  for insert to authenticated
  with check (candidate_id = auth.uid() and status = 'submitted');
create policy job_applications_candidate_update on job_applications
  for update to authenticated
  using (candidate_id = auth.uid())
  with check (candidate_id = auth.uid() and status = 'withdrawn');
create policy job_applications_company_update on job_applications
  for update to authenticated
  using (
    exists (
      select 1 from job_listings j
      where j.id = job_applications.job_id
        and owns_company(j.company_id)
    )
  );
create policy job_applications_staff on job_applications
  for all to authenticated using (is_admin()) with check (is_admin());

create policy saved_jobs_own on saved_jobs
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy hiring_records_company on hiring_records
  for select to authenticated using (owns_company(company_id));
create policy hiring_records_candidate_read on hiring_records
  for select to authenticated using (candidate_id = auth.uid());
create policy hiring_records_company_write on hiring_records
  for insert to authenticated
  with check (owns_company(company_id));
create policy hiring_records_company_update on hiring_records
  for update to authenticated
  using (owns_company(company_id))
  with check (owns_company(company_id));
create policy hiring_records_staff on hiring_records
  for all to authenticated using (is_admin()) with check (is_admin());

-- events
create policy event_categories_public_read on event_categories
  for select to anon, authenticated using (true);

create policy events_public_read on events
  for select to anon, authenticated using (status = 'published');
create policy events_organizer_read on events
  for select to authenticated using (organizer_id = auth.uid());
create policy events_organizer_write on events
  for insert to authenticated
  with check (organizer_id = auth.uid() and status in ('draft','published'));
create policy events_organizer_update on events
  for update to authenticated
  using (organizer_id = auth.uid())
  with check (organizer_id = auth.uid());
create policy events_staff on events
  for all to authenticated using (is_admin()) with check (is_admin());

create policy event_registrations_own on event_registrations
  for select to authenticated using (user_id = auth.uid());
create policy event_registrations_insert_own on event_registrations
  for insert to authenticated
  with check (user_id = auth.uid() and status in ('registered','waitlisted'));
create policy event_registrations_update_own on event_registrations
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and status in ('cancelled','attended','no_show'));
create policy event_registrations_organizer_read on event_registrations
  for select to authenticated
  using (
    exists (
      select 1 from events e
      where e.id = event_id and e.organizer_id = auth.uid()
    )
  );
create policy event_registrations_staff on event_registrations
  for all to authenticated using (is_admin()) with check (is_admin());
-- organizers may cancel attendees of their own events
create policy event_registrations_organizer_update on event_registrations
  for update to authenticated
  using (
    exists (
      select 1 from events e
      where e.id = event_id and e.organizer_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from events e
      where e.id = event_id and e.organizer_id = auth.uid()
    )
    and status in ('cancelled','attended','no_show')
  );

-- business
create policy business_categories_public_read on business_categories
  for select to anon, authenticated using (true);

create policy businesses_public_read on businesses
  for select to anon, authenticated using (status = 'active');
create policy businesses_owner_all on businesses
  for all to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid() and status in ('pending','active','closed'));
create policy businesses_staff on businesses
  for all to authenticated using (is_admin()) with check (is_admin());

create policy promotions_public_read on promotions
  for select to anon, authenticated
  using (status = 'active' and (starts_at is null or starts_at <= now())
         and (ends_at is null or ends_at > now()));
create policy promotions_owner on promotions
  for all to authenticated
  using (
    exists (select 1 from businesses b
            where b.id = business_id and b.owner_id = auth.uid())
  )
  with check (
    exists (select 1 from businesses b
            where b.id = business_id and b.owner_id = auth.uid())
  );
create policy promotions_staff on promotions
  for all to authenticated using (is_admin()) with check (is_admin());

create policy advertisements_owner on advertisements
  for all to authenticated
  using (
    exists (select 1 from businesses b
            where b.id = business_id and b.owner_id = auth.uid())
  )
  with check (
    exists (select 1 from businesses b
            where b.id = business_id and b.owner_id = auth.uid())
    and status <> 'active' -- staff approval required to go live
  );
create policy advertisements_staff on advertisements
  for all to authenticated using (is_admin()) with check (is_admin());
