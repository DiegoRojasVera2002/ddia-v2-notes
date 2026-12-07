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
-- Permisos de tabla para usuarios con sesión (las políticas RLS limitan a sus propias filas).
-- El rol anónimo no tiene acceso a nada.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.quiz_scores, public.boards, public.notebook to authenticated;
grant insert on public.feedback to authenticated;
