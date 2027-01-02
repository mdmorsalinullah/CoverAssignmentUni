-- Run once in Supabase: SQL Editor -> New query -> paste -> Run
-- A separate table, so cover page ratings never mix with your photo editor's feedback.

create table if not exists public.cover_feedback (
  id         bigint generated always as identity primary key,
  rating     smallint not null check (rating between 1 and 5),
  comment    text check (comment is null or char_length(comment) <= 400),
  created_at timestamptz not null default now()
);

alter table public.cover_feedback enable row level security;

drop policy if exists "anyone can add cover feedback" on public.cover_feedback;
create policy "anyone can add cover feedback" on public.cover_feedback
  for insert to anon with check (true);

drop policy if exists "anyone can read cover feedback" on public.cover_feedback;
create policy "anyone can read cover feedback" on public.cover_feedback
  for select to anon using (true);

grant select, insert on public.cover_feedback to anon;

create or replace function public.cover_feedback_stats()
returns table(average numeric, total bigint)
language sql stable as $$
  select coalesce(round(avg(rating)::numeric, 2), 0), count(*) from public.cover_feedback
$$;
grant execute on function public.cover_feedback_stats() to anon;

-- To remove an unwanted review: Table Editor -> cover_feedback -> delete the row.
