-- The table behind js/sync.js. Paste it into the SQL editor of the Supabase project and run it once.
-- One row for each player. rev goes up by one with every save, so that two devices cannot overwrite each other.
create table public.progress (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null check (octet_length(data::text) < 5000000),
  rev integer not null default 1
);

alter table public.progress enable row level security;
revoke all on public.progress from anon, authenticated;
grant select, insert, update on public.progress to authenticated;

create policy "read your own" on public.progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "begin your own" on public.progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "save your own" on public.progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
