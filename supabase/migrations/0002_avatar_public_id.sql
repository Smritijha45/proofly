-- Optional migration: store Cloudinary public_id alongside avatar_url for clean asset replacement & deletion
alter table public.profiles
  add column if not exists avatar_public_id text;
