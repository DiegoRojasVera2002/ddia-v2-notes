-- Cuaderno personal: notas propias y textos editados por cada usuario (por capítulo).
-- key: 'n:<ancla>' para notas, 'e:<idioma>:<campo>' para textos editados.
create table if not exists public.notebook (
  user_id    uuid not null references auth.users (id) on delete cascade,
  chapter    smallint not null check (chapter between 1 and 14),
  key        text not null check (char_length(key) <= 80),
  body       text not null check (char_length(body) <= 20000),
  updated_at timestamptz not null default now(),
  primary key (user_id, chapter, key)
);
alter table public.notebook enable row level security;
drop policy if exists "notebook: dueño" on public.notebook;
create policy "notebook: dueño" on public.notebook
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
