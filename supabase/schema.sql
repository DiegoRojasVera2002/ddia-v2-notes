-- Tablas de DDIA: progreso del quiz y pizarra por usuario y capítulo.
-- Cada persona solo puede ver y modificar lo suyo (Row Level Security).

create table if not exists public.quiz_scores (
  user_id    uuid not null references auth.users (id) on delete cascade,
  chapter    smallint not null check (chapter between 1 and 14),
  best       smallint not null default 0 check (best between 0 and 5),
  last       smallint not null default 0 check (last between 0 and 5),
  updated_at timestamptz not null default now(),
  primary key (user_id, chapter)
);

create table if not exists public.boards (
  user_id    uuid not null references auth.users (id) on delete cascade,
  chapter    smallint not null check (chapter between 1 and 14),
  scene      jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, chapter),
  constraint scene_max_size check (pg_column_size(scene) < 3000000)
);

alter table public.quiz_scores enable row level security;
alter table public.boards      enable row level security;

drop policy if exists "quiz_scores: dueño" on public.quiz_scores;
create policy "quiz_scores: dueño" on public.quiz_scores
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "boards: dueño" on public.boards;
create policy "boards: dueño" on public.boards
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
