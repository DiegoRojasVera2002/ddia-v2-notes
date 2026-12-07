-- Permisos de tabla para usuarios con sesión (las políticas RLS limitan a sus propias filas).
-- El rol anónimo no tiene acceso a nada.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.quiz_scores, public.boards, public.notebook to authenticated;
grant insert on public.feedback to authenticated;
