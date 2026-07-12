-- این کوئری رو کامل توی Supabase SQL Editor اجرا کن (یک بار کافیه)
-- شامل: جدول کاربران، آگهی‌ها، عکس‌ها (Storage) و دسترسی‌ها

create extension if not exists pgcrypto;

-- ============ پروفایل کاربران ============
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  is_admin boolean default false,
  created_at timestamptz default now()
);

alter table profiles enable row level security;

drop policy if exists "Profiles are publicly readable" on profiles;
drop policy if exists "Users can update own profile" on profiles;

create policy "Profiles are publicly readable"
  on profiles for select using (true);

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

-- ساخت خودکار پروفایل بعد از ثبت‌نام
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', new.email));
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============ آگهی‌ها ============
create table if not exists listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  title text not null,
  description text not null,
  city text not null,
  category text not null,
  date text,
  contact text,
  accent text,
  rotate numeric,
  image_url text,
  lat double precision,
  lng double precision,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- اگه جدول از قبل با ساختار قدیمی وجود داره، ستون‌های جدید رو اضافه کن
alter table listings add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table listings add column if not exists image_url text;
alter table listings add column if not exists lat double precision;
alter table listings add column if not exists lng double precision;
alter table listings add column if not exists updated_at timestamptz default now();

alter table listings enable row level security;

drop policy if exists "Public read access" on listings;
drop policy if exists "Public insert access" on listings;
drop policy if exists "Public delete access" on listings;
drop policy if exists "Logged-in users can insert their own listings" on listings;
drop policy if exists "Owners and admins can update listings" on listings;
drop policy if exists "Owners and admins can delete listings" on listings;

create policy "Public read access"
  on listings for select using (true);

create policy "Logged-in users can insert their own listings"
  on listings for insert
  with check (auth.uid() = user_id);

create policy "Owners and admins can update listings"
  on listings for update
  using (
    auth.uid() = user_id
    or exists (select 1 from profiles where id = auth.uid() and is_admin = true)
  );

create policy "Owners and admins can delete listings"
  on listings for delete
  using (
    auth.uid() = user_id
    or exists (select 1 from profiles where id = auth.uid() and is_admin = true)
  );

-- ============ استوریج برای عکس آگهی‌ها ============
insert into storage.buckets (id, name, public)
values ('listing-images', 'listing-images', true)
on conflict (id) do nothing;

drop policy if exists "Public read of listing images" on storage.objects;
drop policy if exists "Authenticated users can upload listing images" on storage.objects;
drop policy if exists "Owners can delete their listing images" on storage.objects;

create policy "Public read of listing images"
  on storage.objects for select
  using (bucket_id = 'listing-images');

create policy "Authenticated users can upload listing images"
  on storage.objects for insert
  with check (bucket_id = 'listing-images' and auth.role() = 'authenticated');

create policy "Owners can delete their listing images"
  on storage.objects for delete
  using (bucket_id = 'listing-images' and auth.uid() = owner);

-- ============ اولین ادمین رو دستی بساز ============
-- بعد از اینکه با ایمیل خودت ثبت‌نام کردی، این خط رو اجرا کن (ایمیلتو جایگزین کن):
-- update profiles set is_admin = true where id = (select id from auth.users where email = 'your-email@example.com');

-- ============ چند نمونه آگهی اولیه (فقط اگه جدول خالی باشه) ============
insert into listings (title, description, city, category, date, contact, accent, rotate, lat, lng)
select * from (values
  ('تور طبیعت‌گردی دشت لاله‌های واژگون', 'یک روز کامل در دل کوهستان بینالود، پیاده‌روی سبک و ناهار سنتی.', 'نیشابور', 'tour', '۱۴۰۴/۰۴/۲۵', '@neyshabur_tours', '#1C7C74', -2.4, 36.2133, 58.7958),
  ('شب موسیقی سنتی در باغ ملی', 'اجرای زنده سنتور و تنبک زیر آسمون باز.', 'مشهد', 'event', '۱۴۰۴/۰۵/۰۲', '0915xxxxxxx', '#D6456C', 1.8, 36.2605, 59.6168),
  ('کافه‌گردی محله دروازه دولت', 'معرفی پنج کافه دنج برای یک بعدازظهر آروم.', 'تهران', 'place', null, null, '#F2A93B', -3, 35.7219, 51.4215),
  ('دورهمی اسکیت شبانه پارک ملت', 'هر جمعه شب، جمع اسکیت‌بازهای شهر.', 'اصفهان', 'fun', 'هر جمعه', '@isfahan_skate', '#3D6EDB', 2.6, 32.6546, 51.6680)
) as sample_data
where not exists (select 1 from listings);
