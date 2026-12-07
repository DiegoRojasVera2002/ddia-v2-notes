-- Feedback de los usuarios. Cada uno solo puede insertar el suyo; nadie lo lee desde la app
-- (se revisa en el panel de Supabase: Table Editor → feedback).
create table if not exists public.feedback (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users (id) on delete cascade,
  email      text,
  kind       text not null check (kind in ('idea', 'bug', 'content', 'other')),
  mood       smallint check (mood between 1 and 4),
  message    text not null check (char_length(message) between 1 and 4000),
  page       text check (char_length(page) <= 200),
  lang       text check (lang in ('es', 'en')),
  created_at timestamptz not null default now()
);
alter table public.feedback enable row level security;
drop policy if exists "feedback: insertar el propio" on public.feedback;
create policy "feedback: insertar el propio" on public.feedback
  for insert to authenticated with check (auth.uid() = user_id);
