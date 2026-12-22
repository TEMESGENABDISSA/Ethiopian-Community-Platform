-- 0007_culture — Ethiopian cultural heritage & information center

-- ---------- categories ----------

create table public.culture_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name_i18n jsonb not null,
  description_i18n jsonb not null default '{}'::jsonb,
  sort_order int not null default 0,
  status text not null default 'active' check (status in ('active','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger culture_categories_updated_at before update on culture_categories
  for each row execute function set_updated_at();

-- ---------- articles ----------

create table public.culture_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  category_id uuid references culture_categories(id) on delete set null,
  author_id uuid not null references profiles(id) on delete restrict,
  title_i18n jsonb not null,
  excerpt_i18n jsonb not null default '{}'::jsonb,
  body_i18n jsonb not null,
  cover_image_path text,
  source_note text,
  status text not null default 'draft'
    check (status in ('draft','pending','published','archived')),
  featured boolean not null default false,
  view_count int not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger culture_articles_updated_at before update on culture_articles
  for each row execute function set_updated_at();
create index culture_articles_feed_idx on culture_articles (status, published_at desc);
create index culture_articles_category_idx on culture_articles (category_id, status);
create index culture_articles_featured_idx on culture_articles (featured) where featured;
create index culture_articles_search_idx on culture_articles
  using gin ((title_i18n->>'en') gin_trgm_ops, (title_i18n->>'am') gin_trgm_ops,
              (body_i18n->>'en') gin_trgm_ops, (body_i18n->>'am') gin_trgm_ops);

-- keep published_at in sync with status
create or replace function public.culture_article_publish_ts()
returns trigger language plpgsql as $$
begin
  if TG_OP = 'INSERT' then
    if new.status = 'published' then
      new.published_at := now();
    end if;
  elsif new.status = 'published' and old.status is distinct from 'published' then
    new.published_at := now();
  elsif new.status <> 'published' then
    new.published_at := null;
  end if;
  return new;
end $$;
create trigger culture_articles_publish_ts before update on culture_articles
  for each row execute function culture_article_publish_ts();
create trigger culture_articles_publish_ts_ins before insert on culture_articles
  for each row execute function culture_article_publish_ts();

-- public view counter (published articles only)
create or replace function public.culture_article_view(p_id uuid)
returns void language sql security definer
set search_path = public as $$
  update culture_articles set view_count = view_count + 1
  where id = p_id and status = 'published';
$$;
grant execute on function public.culture_article_view(uuid) to anon, authenticated;

-- ---------- user submissions ----------

create table public.culture_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null check (char_length(title) between 5 and 200),
  body text not null check (char_length(body) between 50 and 20000),
  locale text not null default 'en' check (locale in ('en','am')),
  category_id uuid references culture_categories(id) on delete set null,
  status text not null default 'pending'
    check (status in ('pending','approved','rejected')),
  reviewer_id uuid references profiles(id) on delete set null,
  review_note text,
  article_id uuid references culture_articles(id) on delete set null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index culture_submissions_status_idx on culture_submissions (status, created_at desc);
create index culture_submissions_user_idx on culture_submissions (user_id, created_at desc);

-- ---------- RLS ----------

alter table culture_categories enable row level security;
alter table culture_articles enable row level security;
alter table culture_submissions enable row level security;

create policy culture_categories_public_read on culture_categories
  for select to anon, authenticated using (status = 'active');
create policy culture_categories_staff on culture_categories
  for all to authenticated using (is_admin()) with check (is_admin());

create policy culture_articles_public_read on culture_articles
  for select to anon, authenticated using (status = 'published');
create policy culture_articles_author_read on culture_articles
  for select to authenticated using (author_id = auth.uid());
create policy culture_articles_author_insert on culture_articles
  for insert to authenticated
  with check (author_id = auth.uid() and status = 'draft');
create policy culture_articles_staff on culture_articles
  for all to authenticated using (is_admin()) with check (is_admin());

create policy culture_submissions_own on culture_submissions
  for select to authenticated using (user_id = auth.uid());
create policy culture_submissions_insert_own on culture_submissions
  for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending');
create policy culture_submissions_staff on culture_submissions
  for all to authenticated using (is_admin()) with check (is_admin());

-- ---------- media bucket ----------

insert into storage.buckets (id, name, public)
values ('culture-media', 'culture-media', true)
on conflict (id) do nothing;

create policy culture_media_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'culture-media');
create policy culture_media_insert_own on storage.objects
  for insert to authenticated
  with check (bucket_id = 'culture-media'
    and (storage.foldername(name))[1] = auth.uid()::text);
create policy culture_media_update_own on storage.objects
  for update to authenticated
  using (bucket_id = 'culture-media'
    and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'culture-media'
    and (storage.foldername(name))[1] = auth.uid()::text);
create policy culture_media_staff_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'culture-media' and is_admin());

-- ---------- seed categories ----------

insert into culture_categories (slug, name_i18n, description_i18n, sort_order) values
('history', '{"en":"History","am":"ታሪክ"}', '{"en":"Ethiopia''s ancient kingdoms, empires, and the story of a never-colonized nation.","am":"የኢትዮጵያ ጥንታውያን መንግሥታት፣ የንጉሣዊ መንግሥታት እና ያልተገደበች አገር ታሪክ።"}', 1),
('languages-literature', '{"en":"Languages & Literature","am":"ቋንቋዎች እና ሥነ-ጽሑፍ"}', '{"en":"Over 80 languages, the Ge'ez script, and one of Africa''s oldest written traditions.","am":"ከ80 በላይ ቋንቋዎች፣ የግዕዝ ፊደል እና ከአፍሪካ በጣም ጥንታዊ የጽሑፍ ቅርሶች።"}', 2),
('food', '{"en":"Traditional Food","am":"ባህላዊ ምግቦች"}', '{"en":"Injera, wat, kitfo, and the fasting cuisine that shapes daily life.","am":"እንጀራ፣ ወጥ፣ ክትፎ እና ዕለታዊ ኑሮን የሚቀርጽ የጾም ምግብ።"}', 3),
('clothing', '{"en":"Traditional Clothing","am":"ባህላዊ ልብሶች"}', '{"en":"Habesha kemis, netela, and the woven identity of Ethiopia''s regions.","am":"ሐበሻ ቀሚስ፣ ነጠላ እና የኢትዮጵያ ክልሎች የተላቀቀ ልብስ።"}', 4),
('music-dance', '{"en":"Music & Dance","am":"ሙዚቃ እና ዳንስ"}', '{"en":"Timkeets, eskista, masinko, and the sounds of celebration.","am":"ቲምኬት፣ እስክስታ፣ ማሲንኮ እና የድግስ ድምጾች።"}', 5),
('celebrations', '{"en":"Cultural Celebrations","am":"ባህላዊ ክብረ በዓላት"}', '{"en":"Timkat, Meskel, Enkutatash, and the rituals that bring communities together.","am":"ጥምቅት፣ መስቀል፣ እንቁጣጣሽ እና ማህበረሰቦችን የሚያገናኙ ሥነ-ሥርዓቶች።"}', 6),
('holidays', '{"en":"Ethiopian Holidays","am":"የኢትዮጵያ በዓላት"}', '{"en":"The Ethiopian calendar, public holidays, and how they are observed.","am":"የኢትዮጵያ ዘመን አቆጣጠር፣ የሕዝብ በዓላት እና እንዴት እንደሚከበሩ።"}', 7),
('coffee-ceremony', '{"en":"Coffee Ceremony","am":"የቡና ሥነ-ሥርዓት"}', '{"en":"Buna — the three-round ritual that is the heart of Ethiopian hospitality.","am":"ቡና — የሶስት ዙር ሥነ-ሥርዓት የኢትዮጵያ እንግዳ ልብ ነው።"}', 8),
('regional-cultures', '{"en":"Regional Cultures","am":"የክልል ባህሎች"}', '{"en":"Oromo, Tigray, Somali, Afar, Sidama, Gurage and more — Ethiopia is not one culture.","am":"ኦሮሞ፣ ትግራይ፣ ሶማሌ፣ አፋር፣ ሲዳማ፣ ጉራጌ እና ሌሎች — ኢትዮጵያ አንድ ባህል አይደለችም።"}', 9),
('community-traditions', '{"en":"Community Traditions","am":"የማህበረሰብ ባህላዊ ትውልዶች"}', '{"en":"Iddir, elders'' councils, savings associations, and mutual support.","am":"ኢድድር፣ የአርጋውያን ስብሰባ፣ የቁጠባ ማህበራት እና ጋራ ድጋፍ።"}', 10),
('cultural-events', '{"en":"Cultural Events","am":"ባህላዊ ዝግጅቶች"}', '{"en":"Festivals, exhibitions, concerts, and gatherings celebrating Ethiopian heritage.","am":"በዓላት፣ ዓሳዎች፣ የሙዚቃ ዝግጅቶች እና የኢትዮጵያ ቅርስ የሚያከብሩ መሰብሰባዎች።"}', 11),
('education', '{"en":"Education & Learning","am":"ትምህርት እና ማወቅ"}', '{"en":"Articles, guides, and resources for learning about Ethiopia and its people.","am":"ስለ ኢትዮጵያ እና ሕዝቧ ለማወቅ ጽሑፎች፣ መመሪያዎች እና ሀብቶች።"}', 12)
on conflict (slug) do nothing;
