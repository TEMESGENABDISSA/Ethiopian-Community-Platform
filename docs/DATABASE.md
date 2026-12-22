# Database Architecture — Ethiopian Community Platform

Supabase (PostgreSQL 15+) + Supabase Auth + Supabase Storage.
This document is the design baseline; versioned SQL migrations follow after
approval.

## 1. Design principles

- **Auth boundary**: Supabase `auth.users` owns credentials. Every
  app-level person is a `profiles` row with `id = auth.users.id` (FK,
  `on delete cascade`). No passwords or PII live outside `auth`.
- **Roles are data, not JWT claims**: `user_roles`, `admin_roles`, and
  `company_memberships.businesses`/`businesses.owner_id` decide
  authorization. RLS reads them; clients can never write them.
- **RLS on every table** — including lookup tables. `anon` gets read-only
  access to published content only.
- **Soft delete + audit**: user-facing content uses `deleted_at` /
  `removed_at` tombstones so threads keep structure (matches the published
  delete-account behavior). Hard deletes only via retention jobs.
- **Bilingual content**: user-facing text columns are `jsonb` shaped
  `{"en": "...", "am": "..."}` (see §8). System/enum/status fields stay
  single-language codes.
- **Money/PII minimalism**: no payment data in v1 (site already states no
  payments). Store only what features need.
- **Search**: `pg_trgm` GIN indexes on name/title/description text plus
  cursor pagination (`keyset`) on hot lists; offset pagination acceptable
  for admin/moderation queues.
- **Realtime**: `messages`, `notifications`, `posts` are Realtime-
  published; RLS applies to Realtime subscriptions automatically.

## 2. Global conventions

| Convention | Rule |
|---|---|
| Primary keys | `uuid` `default gen_random_uuid()`; `profiles.id` = `auth.users.id` |
| Timestamps | `created_at timestamptz not null default now()`, `updated_at` maintained by trigger |
| Status | `text` + `CHECK` constraint (enum-like; cheaper to evolve than PG enums) |
| Soft delete | `deleted_at timestamptz` where content must tombstone |
| Audit | `created_by uuid references profiles(id)`, `updated_by` where relevant |
| Money | none in v1 |
| Files | Supabase Storage objects referenced by `storage_path`, never public URLs baked into rows |

Indexing rules: FK columns indexed; `(status, created_at desc)` composite
indexes on feed-style tables; trigram GIN on searchable text; unique
partial indexes for "one active X per Y" rules.

## 3. ERD

```mermaid
erDiagram
    auth_users ||--|| profiles : "1:1"
    auth_users ||--o{ user_roles : has
    auth_users ||--o{ user_settings : has
    auth_users ||--o{ admin_roles : "granted (service only)"

    cities ||--o{ communities : "1:N (city community)"
    cities ||--o{ community_memberships : located_in
    communities ||--o{ community_memberships : has
    profiles ||--o{ community_memberships : joins
    communities ||--o{ posts : contains
    posts ||--o{ comments : has
    posts ||--o{ reactions : receives
    posts ||--o{ post_media : has
    comments ||--o{ reactions : receives

    profiles ||--o{ companies : "founder/member"
    companies ||--o{ company_memberships : has
    profiles ||--o{ company_memberships : belongs_to
    companies ||--o{ job_listings : posts
    job_listings ||--o{ job_applications : receives
    profiles ||--o{ candidate_profiles : has
    profiles ||--o{ hiring_records : "as employer/employee"
    companies ||--o{ hiring_records : employs

    event_categories ||--o{ events : categorizes
    cities ||--o{ events : hosted_in
    events ||--o{ event_registrations : has
    profiles ||--o{ event_registrations : attends

    business_categories ||--o{ businesses : categorizes
    profiles ||--o{ businesses : owns
    cities ||--o{ businesses : located_in
    businesses ||--o{ promotions : runs
    businesses ||--o{ advertisements : runs

    cities ||--o{ housing_listings : located_in
    profiles ||--o{ housing_listings : posts
    housing_listings ||--o{ housing_applications : receives
    profiles ||--o{ housing_applications : submits

    profiles ||--o{ conversations : participates
    conversations ||--o{ conversation_members : has
    conversations ||--o{ messages : contains
    profiles ||--o{ notifications : receives

    profiles ||--o{ content_reports : files
    content_reports ||--o{ moderation_actions : yields
    moderation_actions ||--o{ audit_logs : logged
```

## 4. Module designs

### 4.1 Identity

**`profiles`** — 1:1 with `auth.users`.
`id uuid pk → auth.users.id on delete cascade`,
`display_name text`, `username citext unique` (nullable until set),
`avatar_path text`, `bio_i18n jsonb`, `phone_e164 text`,
`primary_city_id uuid → cities`, `account_type text check in
('personal','business')`, `onboarding_state text`,
`is_verified boolean default false`, `created_at/updated_at`.
RLS: owner read/update own row; public read of non-sensitive fields is
achieved via a `public_profiles` **view** (excludes phone, email-adjacent
fields) — base table stays owner+staff only. Username change rate-limited
in app layer.

**`user_roles`** — `user_id → profiles`, `role text check in
('member','moderator','admin')`, `granted_by → profiles`,
`created_at`. Unique `(user_id, role)`. **Writes: service role only**
(via admin API route with staff check); members can only `select` their
own rows. This is the anti-escalation boundary.

**`user_settings`** — `user_id pk → profiles on delete cascade`,
`locale text default 'en'`, `notifications jsonb` (per-type opt-ins),
`privacy jsonb` (profile visibility, online status), `updated_at`.
Owner-only RLS.

**`admin_roles`** — separate, narrower than `user_roles`: scoped admin
permissions (`scope text` e.g. `moderation`, `cities`, `businesses`,
`admin`), `granted_by`, `expires_at` optional. Service-role writes only.

### 4.2 Community

**`cities`** — `slug text unique`, `name_i18n jsonb`,
`country text`, `region text`, `status text check in
('active','coming_soon','paused')`, `whatsapp_url text` (optional,
nullable — referenced by the city directory), `sort_order int`,
timestamps. Seeded to match `src/lib/data/cities.ts` (marketing data
becomes DB-driven later). Public read; staff write.

**`communities`** — `city_id → cities not null`, `type text check in
('city','topic','business')`, `name_i18n jsonb`, `description_i18n jsonb`,
`status`, `created_by → profiles`. Unique `(city_id, type)` for the
single city-community per city. Public read for active; members write
only via moderated flows.

**`community_memberships`** — `community_id → communities`,
`user_id → profiles`, `role text check in ('member','moderator')`,
`status text check in ('active','left','removed','banned')`,
`joined_at`. Unique `(community_id, user_id)` partial on
`status='active'`. Members can insert own membership (join), update own
status to `left`; moderators change others'.

**`posts`** — `community_id → communities`, `author_id → profiles`,
`title_i18n jsonb`, `body_i18n jsonb`, `type text check in
('discussion','job','housing','event','recommendation','announcement')`,
`status text check in ('published','pending','removed','hidden')`,
`removed_at`, `removed_by → profiles`, `comment_count int`,
`reaction_count int` (denormalized counters, maintained by trigger),
timestamps. Indexes: `(community_id, status, created_at desc)`,
`(author_id, created_at desc)`, trigram on body text (en+am extracted).

**`comments`** — `post_id → posts on delete cascade`,
`parent_id → comments` (one level of threading), `author_id`,
`body_i18n jsonb`, `status`, `deleted_at`, timestamps.
Index `(post_id, created_at)`.

**`reactions`** — `post_id → posts`, `comment_id → comments` (exactly one
set, CHECK), `user_id`, `type text check in ('like','celebrate','support')`,
`created_at`. Unique `(user_id, post_id)` / `(user_id, comment_id)`
partial per target. Insert/delete own only.

**`post_media`** — `post_id → posts on delete cascade`,
`storage_bucket text`, `storage_path text`, `kind text check in
('image','video')`, `width/height int`, `sort_order int`,
`moderation_status text`. Storage in private bucket `post-media`,
signed URLs after RLS-checked read.

### 4.3 Employment

**`companies`** — `name_i18n jsonb`, `slug unique`, `website`,
`logo_path`, `description_i18n jsonb`, `owner_id → profiles`,
`status check in ('active','unverified','suspended')`, timestamps.
**`company_memberships`** — `company_id`, `user_id`, `role check in
('owner','recruiter','member')`, `status`. Unique active per
`(company_id,user_id)`; exactly one `owner` enforced by partial unique
index `(company_id) where role='owner' and status='active'`.

**`job_listings`** — `company_id → companies`, `posted_by → profiles`,
`title_i18n jsonb`, `description_i18n jsonb`, `location_i18n jsonb`,
`type check in ('full_time','part_time','contract','internship')`,
`status check in ('draft','open','paused','closed','removed')`,
`expires_at`, timestamps. Index `(status, created_at desc)`, trigram.

**`candidate_profiles`** — `user_id pk → profiles on delete cascade`,
`headline_i18n jsonb`, `skills text[]`, `experience_i18n jsonb`,
`resume_path text`, `visibility check in ('private','members','public')`,
`updated_at`. Private by default; visibility gates reads.

**`job_applications`** — `job_id → job_listings`, `candidate_id →
candidate_profiles`, `cover_note_i18n jsonb`, `status check in
('submitted','reviewing','shortlisted','rejected','hired','withdrawn')`,
timestamps. Unique `(job_id, candidate_id)` — one application per job.
Candidate reads own; company members (recruiter+) read applications to
their jobs; author of job can't be applicant (CHECK via trigger or app).

**`hiring_records`** — `company_id`, `candidate_id → profiles`,
`job_id → job_listings` (nullable, for off-platform hires),
`role_title_i18n jsonb`, `start_date`, `end_date`, `status check in
('active','ended','disputed')`, `verified_by → profiles`. Both parties
read own; company members read company records.

### 4.4 Events

**`event_categories`** — `slug unique`, `name_i18n jsonb`, `icon`. Public read.

**`events`** — `category_id → event_categories`, `city_id → cities`,
`organizer_id → profiles`, `title_i18n jsonb`, `description_i18n jsonb`,
`starts_at timestamptz`, `ends_at`, `venue_i18n jsonb`,
`is_online boolean`, `capacity int`, `status check in
('draft','published','cancelled','completed')`, timestamps.
Index `(status, starts_at)`, `(city_id, starts_at)`.

**`event_registrations`** — `event_id`, `user_id`, `status check in
('registered','waitlisted','cancelled','attended','no_show')`,
`checked_in_at`, timestamps. Unique `(event_id, user_id)` on
non-cancelled. Capacity enforced by trigger counting `registered`.

### 4.5 Business

**`business_categories`** — like `event_categories`: `slug unique`,
`name_i18n jsonb`.

**`businesses`** — `owner_id → profiles`, `category_id →
business_categories`, `city_id → cities`, `name_i18n jsonb`,
`slug unique`, `description_i18n jsonb`, `phone`, `website`,
`logo_path`, `cover_path`, `status check in
('pending','active','suspended','closed')`, `verified_at`,
`verification_doc_path` (private bucket). Owner manages; public reads
`active` only via view.

**`promotions`** — `business_id → businesses`, `title_i18n jsonb`,
`body_i18n jsonb`, `media_path`, `starts_at`, `ends_at`,
`placement text`, `status`. Business owner writes own; public reads
active in-window.

**`advertisements`** — `business_id`, `campaign_name`, `creative_path`,
`targeting jsonb`, `budget_cents bigint` (informational only — no
payments in v1), `impressions`, `clicks`, `status check in
('draft','active','paused','ended')`. Staff approve before `active`.

### 4.6 Housing

**`housing_listings`** — `author_id → profiles`, `city_id → cities`,
`kind check in ('rent','sale','room','shared')`, `title_i18n jsonb`,
`description_i18n jsonb`, `price_amount numeric`, `price_currency char(3)`,
`bedrooms`, `address_hint text` (approximate only — never exact address
publicly), `lat/lng` optional, `photos text[]` of storage paths,
`status check in ('open','occupied','closed','removed')`, `expires_at`,
timestamps. Index `(city_id, status, created_at desc)`, trigram.

**`housing_applications`** — `listing_id`, `applicant_id → profiles`,
`message_i18n jsonb`, `status check in
('sent','viewed','accepted','declined','withdrawn')`, timestamps.
Unique `(listing_id, applicant_id)`.

### 4.7 Communication

**`conversations`** — `type check in ('direct','group','city','support')`,
`name_i18n jsonb` (groups), `city_id` (city chats), `created_by`,
timestamps, `last_message_at` (denormalized for inbox ordering).

**`conversation_members`** — `conversation_id`, `user_id`,
`role check in ('member','admin')`, `last_read_at`, `muted_until`,
`status check in ('active','left','removed')`. Unique
`(conversation_id, user_id)`. **This table is the privacy gate**: every
`messages` policy joins through it.

**`messages`** — `conversation_id`, `sender_id → profiles`,
`body_i18n jsonb` (or `body_en/body_am` columns — decide in migration;
jsonb preferred for consistency), `kind check in ('text','image','system')`,
`media_path`, `reply_to → messages`, `edited_at`, `deleted_at`,
`created_at`. Index `(conversation_id, created_at desc)` — keyset
pagination by `(created_at, id)`. **No UPDATE of `body` allowed** —
revoke update; edits write tombstone + `edited_at` via delete+insert or
a dedicated `message_edits` audit if required. Decide: simplest compliant
model = `deleted_at` tombstone only, no body edits in v1.

**`notifications`** — `user_id`, `type text`, `actor_id → profiles`,
`entity_type`, `entity_id`, `payload jsonb`, `read_at`, `created_at`.
Index `(user_id, read_at nulls first, created_at desc)`. Insert via
security-definer trigger/functions only (prevents spoofed
notifications); user updates `read_at` own rows only.

### 4.8 Moderation

**`content_reports`** — `reporter_id → profiles`,
`target_type text check in ('post','comment','message','user','business',
'housing','job','event')`, `target_id uuid`, `reason text check in (...)`,
`details text`, `status check in ('open','reviewing','actioned',
'dismissed','escalated')`, `assigned_to → profiles`, timestamps.
Unique partial `(reporter_id, target_type, target_id) where status in
('open','reviewing')` — prevents report spam. Reporter reads own;
moderators read all.

**`moderation_actions`** — `report_id → content_reports` (nullable for
proactive actions), `actor_id → profiles`, `action text check in
('warn','remove_content','restrict_user','suspend','ban','dismiss')`,
`target_type/target_id`, `reason`, `created_at`. **Append-only**:
`revoke update, delete`.

**`audit_logs`** — `actor_id → profiles`, `action text`, `entity_type`,
`entity_id`, `before jsonb`, `after jsonb`, `ip inet`, `created_at`.
Append-only, staff read only, written by security-definer functions or
DB triggers — never directly by clients.

## 5. RLS policy matrix (summary)

| Table group | anon | member | moderator | admin |
|---|---|---|---|---|
| cities, categories, published content | SELECT | SELECT | SELECT | ALL |
| profiles (base) | — | own row | own + reported | ALL |
| public_profiles view | SELECT | SELECT | SELECT | SELECT |
| posts/comments | SELECT published | SELECT + own CUD | + hide/remove | ALL |
| community_memberships | — | own join/leave | + manage members | ALL |
| conversations/messages | — | member-of-conversation only | + review reports | ALL |
| notifications | — | own rows (update read_at) | — | ALL |
| reports/moderation/audit | — | insert own report, read own | read all, act | ALL |
| user_roles/admin_roles | — | SELECT own | — | service-role only writes |
| companies/jobs/businesses/housing/events own rows | SELECT active | + own CRUD | + suspend | ALL |

Enforcement helpers (security-definer functions, `stable`):
`is_member(conversation_id)`, `community_role(community_id)`,
`has_role(role)`, `is_admin_scope(scope)`, `owns_company(company_id)`.

## 6. Role-escalation prevention

- `user_roles`, `admin_roles`, `company_memberships.role='owner'`,
  `businesses.owner_id`, `profiles.account_type` are writable **only** by
  `service_role` or `security definer` functions that themselves check
  `has_role('admin')`.
- RLS `WITH CHECK` on self-insert paths forbids supplying role columns
  (columns aren't in the insert policy's allowed set — enforced by
  column-level `GRANT` + policy).
- No client ever receives service-role key; server actions/API routes use
  `SUPABASE_SERVICE_ROLE_KEY` env only.
- `auth.users` raw_user_meta_data is never trusted for roles.

## 7. Deletion & retention

| Data | Behavior |
|---|---|
| Account deletion request | `profiles` → tombstone (`deleted_at`, scrub PII: phone, bio, avatar); auth user deleted via admin API after verification; `user_settings` cascade-deleted |
| Posts/comments by deleted user | `removed_at` + body replaced with deleted marker (matches published policy) |
| Messages | `deleted_at` tombstone; conversation structure preserved |
| Media files | Storage objects deleted via scheduled job after tombstone grace period (30d) |
| Reports/audit logs | Retained 24 months, then purged by cron; audit_logs append-only |
| Notifications | Cascade on user delete; 90-day retention sweep for read items |
| Job applications/housing applications | Retained while listing active + 12 months after close |
| Backups | Supabase PITR; deletion requests honored within 30 days per published policy |

## 8. Bilingual content strategy

User-facing content columns use `jsonb` `{"en": "…", "am": "…"}`:
`*_i18n` naming makes intent explicit. Queries pick the active locale:
`body_i18n ->> 'am'` etc., with fallback `coalesce(->>'am', ->>'en')`.
Trigram search indexes cover both language blobs. System enums, statuses,
slugs, emails stay non-i18n. User-generated content is **never
auto-translated**; if translation is added it ships as a separate labeled
field (`body_i18n_translated` + `translated_from` metadata).

## 9. Pagination & search

- Feeds/lists: keyset pagination on `(created_at, id)` — stable under
  inserts, cheap.
- Search: `pg_trgm` GIN indexes; `websearch_to_tsquery` optional later.
  Search endpoints filter `status='published'` + community membership.
- Admin queues: offset pagination fine (low volume).

## 10. Storage buckets

| Bucket | Public? | Contents |
|---|---|---|
| `avatars` | public read | profile images (owner write, path = `{user_id}/…`) |
| `post-media` | private | post images/video; signed URLs |
| `business-media` | public read | logos/covers (owner write) |
| `verification-docs` | private, staff read | business verification, KYC-ish docs |
| `housing-photos` | private→signed | listing photos |
| `message-media` | private | chat attachments |

Storage RLS mirrors table policies (folder = owner id).

## 11. Migration plan (after approval)

1. `0001_extensions` — `pg_trgm`, `citext`, `pgcrypto`.
2. `0002_core` — profiles, user_roles, user_settings, admin_roles, cities,
   helper functions.
3. `0003_community` — communities, memberships, posts, comments,
   reactions, post_media.
4. `0004_employment` … `0008_moderation` — module tables.
5. `0009_storage_policies` — bucket definitions + storage.objects policies.
6. `0010_seed` — cities/categories matching current site data.
7. RLS policy tests: pgTAP or scripted `set role` tests per role matrix.

Open questions for review:
- `messages.body` as single `jsonb` vs `body_en`/`body_am` columns?
- Do we need `message_edits` history, or tombstone-only edits?
- `whatsapp_url` on cities — keep public in DB or stay in code?
- Realtime publication list: `messages`, `notifications`, `posts`?
