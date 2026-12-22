-- 0005_storage_realtime_seed

-- ---------- storage buckets ----------

insert into storage.buckets (id, name, public)
values
  ('avatars', 'avatars', true),
  ('post-media', 'post-media', true),
  ('business-media', 'business-media', true),
  ('verification-docs', 'verification-docs', false),
  ('housing-photos', 'housing-photos', false),
  ('message-media', 'message-media', false),
  ('resumes', 'resumes', false)
on conflict (id) do nothing;

-- path convention: first folder segment is the owner user id
-- (post-media/housing/message use {owner_id}/... too)

create policy avatars_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'avatars');
create policy avatars_owner_write on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy avatars_owner_update on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy avatars_owner_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy business_media_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'business-media');
create policy business_media_owner_write on storage.objects
  for insert to authenticated
  with check (bucket_id = 'business-media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy business_media_owner_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'business-media' and (storage.foldername(name))[1] = auth.uid()::text);

-- private buckets: owner write; staff or related-member read via signed URLs
create policy post_media_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'post-media');
create policy post_media_owner_write on storage.objects
  for insert to authenticated
  with check (bucket_id = 'post-media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy post_media_owner_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'post-media' and (storage.foldername(name))[1] = auth.uid()::text);

create policy verification_staff_only on storage.objects
  for all to authenticated
  using (bucket_id = 'verification-docs' and is_admin())
  with check (bucket_id = 'verification-docs' and is_admin());

create policy housing_photos_owner_write on storage.objects
  for insert to authenticated
  with check (bucket_id = 'housing-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy housing_photos_owner_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'housing-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy housing_photos_member_read on storage.objects
  for select to authenticated
  using (bucket_id = 'housing-photos');

create policy message_media_member_rw on storage.objects
  for all to authenticated
  using (bucket_id = 'message-media' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'message-media' and (storage.foldername(name))[1] = auth.uid()::text);

-- resumes: strictly private — owner only; employers get signed URLs via server
create policy resumes_owner_rw on storage.objects
  for all to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'resumes' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------- realtime ----------

alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.posts;

-- ---------- seed: event/business categories ----------

insert into event_categories (slug, name_i18n, icon) values
  ('cultural', '{"en":"Cultural","am":"ባህላዊ"}', 'palette'),
  ('networking', '{"en":"Networking","am":"አገናኝ"}', 'users'),
  ('career', '{"en":"Career","am":"ሙያ"}', 'briefcase'),
  ('social', '{"en":"Social","am":"ማህበራዊ"}', 'coffee'),
  ('sports', '{"en":"Sports","am":"ስፖርት"}', 'trophy'),
  ('community', '{"en":"Community","am":"ማህበረሰብ"}', 'heart')
on conflict (slug) do nothing;

insert into business_categories (slug, name_i18n) values
  ('restaurant', '{"en":"Restaurant & Food","am":"ምግብ"}'),
  ('services', '{"en":"Services","am":"አገልግሎት"}'),
  ('retail', '{"en":"Retail","am":"ሱቅ"}'),
  ('professional', '{"en":"Professional Services","am":"ሙያዊ አገልግሎት"}'),
  ('health', '{"en":"Health & Wellness","am":"ጤና"}'),
  ('education', '{"en":"Education","am":"ትምህርት"}'),
  ('technology', '{"en":"Technology","am":"ቴክኖሎጂ"}'),
  ('other', '{"en":"Other","am":"ሌላ"}')
on conflict (slug) do nothing;

-- cities seeded from src/lib/data/cities.ts (active + coming-soon)
insert into cities (slug, name_i18n, country, region, status, sort_order) values
  ('dallas', '{"en":"Dallas","am":"ዳላስ"}', 'United States', 'North America', 'active', 1),
  ('dmv', '{"en":"DMV","am":"DMV"}', 'United States', 'North America', 'active', 2),
  ('seattle', '{"en":"Seattle","am":"ሲያትል"}', 'United States', 'North America', 'active', 3),
  ('los-angeles', '{"en":"Los Angeles","am":"ሎስ አንጀለስ"}', 'United States', 'North America', 'active', 4),
  ('minneapolis', '{"en":"Minneapolis","am":"ሚኒያፖሊስ"}', 'United States', 'North America', 'active', 5),
  ('toronto', '{"en":"Toronto","am":"ቶሮንቶ"}', 'Canada', 'North America', 'active', 6),
  ('calgary', '{"en":"Calgary","am":"ካልጋሪ"}', 'Canada', 'North America', 'active', 7),
  ('atlanta', '{"en":"Atlanta","am":"አትላንታ"}', 'United States', 'North America', 'active', 8),
  ('boston', '{"en":"Boston","am":"ቦስተን"}', 'United States', 'North America', 'coming_soon', 9),
  ('edmonton', '{"en":"Edmonton","am":"ኤድመንተን"}', 'Canada', 'North America', 'coming_soon', 10),
  ('ottawa', '{"en":"Ottawa","am":"ኦታዋ"}', 'Canada', 'North America', 'coming_soon', 11),
  ('winnipeg', '{"en":"Winnipeg","am":"ዊኒፔግ"}', 'Canada', 'North America', 'coming_soon', 12),
  ('vancouver', '{"en":"Vancouver","am":"ቫንኮንቨር"}', 'Canada', 'North America', 'coming_soon', 13),
  ('berlin', '{"en":"Berlin","am":"በርሊን"}', 'Germany', 'Europe', 'active', 14),
  ('london', '{"en":"London","am":"ለንደን"}', 'United Kingdom', 'Europe', 'active', 15),
  ('stockholm', '{"en":"Stockholm","am":"ስቶኮልም"}', 'Sweden', 'Europe', 'active', 16),
  ('rome', '{"en":"Rome","am":"ሮም"}', 'Italy', 'Europe', 'active', 17),
  ('paris', '{"en":"Paris","am":"ፓሪስ"}', 'France', 'Europe', 'active', 18),
  ('frankfurt', '{"en":"Frankfurt","am":"ፍራንክፈርት"}', 'Germany', 'Europe', 'coming_soon', 19),
  ('milan', '{"en":"Milan","am":"ሚላን"}', 'Italy', 'Europe', 'coming_soon', 20),
  ('riyadh', '{"en":"Riyadh","am":"አርያዳ"}', 'Saudi Arabia', 'Middle East', 'active', 21),
  ('jeddah', '{"en":"Jeddah","am":"ጂዳ"}', 'Saudi Arabia', 'Middle East', 'active', 22),
  ('mecca', '{"en":"Mecca","am":"መካ"}', 'Saudi Arabia', 'Middle East', 'active', 23),
  ('medina', '{"en":"Medina","am":"ማዲና"}', 'Saudi Arabia', 'Middle East', 'active', 24),
  ('dammam', '{"en":"Dammam","am":"ደማም"}', 'Saudi Arabia', 'Middle East', 'active', 25),
  ('dubai', '{"en":"Dubai","am":"ዱባይ"}', 'United Arab Emirates', 'Middle East', 'active', 26),
  ('abu-dhabi', '{"en":"Abu Dhabi","am":"አቡዳቢ"}', 'United Arab Emirates', 'Middle East', 'active', 27),
  ('doha', '{"en":"Doha","am":"ዶሃ"}', 'Qatar', 'Middle East', 'active', 28),
  ('kuwait-city', '{"en":"Kuwait City","am":"ክዌት ከተማ"}', 'Kuwait', 'Middle East', 'active', 29),
  ('muscat', '{"en":"Muscat","am":"ሙስካት"}', 'Oman', 'Middle East', 'active', 30),
  ('addis-ababa', '{"en":"Addis Ababa","am":"አዲስ አበባ"}', 'Ethiopia', 'Africa', 'active', 31),
  ('johannesburg', '{"en":"Johannesburg","am":"ጆሃንስበርግ"}', 'South Africa', 'Africa', 'active', 32),
  ('cape-town', '{"en":"Cape Town","am":"ኬፕ ታውን"}', 'South Africa', 'Africa', 'active', 33),
  ('nairobi', '{"en":"Nairobi","am":"ናይሮቢ"}', 'Kenya', 'Africa', 'active', 34),
  ('tel-aviv', '{"en":"Tel Aviv","am":"ቴል አቪቭ"}', 'Israel', 'Middle East', 'active', 35),
  ('tokyo', '{"en":"Tokyo","am":"ቶኪዮ"}', 'Japan', 'Asia-Pacific', 'active', 36),
  ('sydney', '{"en":"Sydney","am":"ሲድኒ"}', 'Australia', 'Asia-Pacific', 'active', 37),
  ('melbourne', '{"en":"Melbourne","am":"ሜልቦርን"}', 'Australia', 'Asia-Pacific', 'coming_soon', 38),
  ('auckland', '{"en":"Auckland","am":"ኦክላንድ"}', 'New Zealand', 'Asia-Pacific', 'coming_soon', 39),
  ('sao-paulo', '{"en":"São Paulo","am":"ሳኦ ፓውሎ"}', 'Brazil', 'Latin America', 'coming_soon', 40)
on conflict (slug) do nothing;

-- one city community per active city
insert into communities (city_id, type, name_i18n, description_i18n, created_by)
select c.id, 'city',
       jsonb_build_object('en', c.name_i18n->>'en' || ' Community', 'am', (c.name_i18n->>'am') || ' ማህበረሰብ'),
       '{}'::jsonb,
       null
from cities c
where c.status = 'active'
on conflict (city_id, type) do nothing;

-- message media: conversation members can read objects stored at {uid}/{conversation_id}/...
create policy message_media_conversation_read on storage.objects
  for select to authenticated
  using (
    bucket_id = 'message-media'
    and (storage.foldername(name))[2] ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
    and is_conversation_member(((storage.foldername(name))[2])::uuid)
  );
