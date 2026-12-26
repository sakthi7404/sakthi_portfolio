-- Run once in Supabase: SQL Editor > New query > paste > Run.
-- First create the login: Authentication > Users > Add user (email + password).
-- Then change the email on the last line of this file to that login.

create table if not exists public.portfolio_content (
  id int primary key default 1 check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);
create table if not exists public.portfolio_admins (user_id uuid primary key references auth.users on delete cascade);

create or replace function public.is_portfolio_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.portfolio_admins where user_id = (select auth.uid())) $$;

alter table public.portfolio_content enable row level security;
alter table public.portfolio_admins enable row level security; -- no policies: nobody reads it through the API
grant select on public.portfolio_content to anon, authenticated;
grant insert, update on public.portfolio_content to authenticated;
revoke all on public.portfolio_admins from anon, authenticated;

drop policy if exists "portfolio read" on public.portfolio_content;
drop policy if exists "portfolio insert" on public.portfolio_content;
drop policy if exists "portfolio update" on public.portfolio_content;
create policy "portfolio read" on public.portfolio_content for select using (true);
create policy "portfolio insert" on public.portfolio_content for insert to authenticated with check (public.is_portfolio_admin());
create policy "portfolio update" on public.portfolio_content for update to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 5242880, array['image/webp', 'image/png', 'image/jpeg', 'application/pdf'])
on conflict (id) do nothing;
drop policy if exists "portfolio files upload" on storage.objects;
create policy "portfolio files upload" on storage.objects for insert to authenticated with check (bucket_id = 'portfolio' and public.is_portfolio_admin());

insert into public.portfolio_admins (user_id)
select id from auth.users where email = 'CHANGE-ME@example.com' on conflict do nothing;
