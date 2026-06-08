create table if not exists public.gallery_photos (
  id text primary key,
  category text not null check (category in ('children', 'wedding', 'event', 'portrait', 'documentary', 'travel')),
  title text not null,
  description text,
  image_url text not null,
  cloud_path text,
  sort_order bigint not null default 0,
  file_size bigint,
  width integer,
  height integer,
  created_at timestamptz not null default now(),
  is_seed boolean not null default false
);

create index if not exists gallery_photos_category_sort_idx
  on public.gallery_photos (category, sort_order, created_at);

insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', true)
on conflict (id) do update set public = excluded.public;

alter table public.gallery_photos enable row level security;

create policy "Anyone can read gallery photos"
  on public.gallery_photos
  for select
  using (true);

create policy "Anon can manage gallery photos"
  on public.gallery_photos
  for all
  using (true)
  with check (true);

create policy "Anyone can read gallery images"
  on storage.objects
  for select
  using (bucket_id = 'gallery');

create policy "Anon can upload gallery images"
  on storage.objects
  for insert
  with check (bucket_id = 'gallery');

create policy "Anon can update gallery images"
  on storage.objects
  for update
  using (bucket_id = 'gallery')
  with check (bucket_id = 'gallery');

create policy "Anon can delete gallery images"
  on storage.objects
  for delete
  using (bucket_id = 'gallery');
