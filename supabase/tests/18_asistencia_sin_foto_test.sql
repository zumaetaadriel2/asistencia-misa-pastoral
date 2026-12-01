-- Asistencia sin foto: la marca el guía de la comunidad y cuenta como validada.
begin;
create extension if not exists pgtap with schema extensions;
select plan(10);

select ok(not has_function_privilege('anon', 'public.marcar_asistencia_sin_foto(bigint,int,text)', 'execute'), 'un alumno no puede marcarla');

-- Ana (TEST22, San Pablo) en una semana sin registro
select set_config('request.jwt.claims', '{"email": "guia.uno@ejemplo.com", "role": "authenticated"}', true);
set local role authenticated;
select lives_ok(
  $$select public.marcar_asistencia_sin_foto((select id from public.alumnos where codigo = 'TEST22'), 2, ' Sus padres no autorizan fotos ')$$,
  'su guía marca que asistió sin foto'
);
reset role;

select is(
  (select estado::text || '|' || coalesce(envio_actual_id::text, 'sin foto') || '|' || motivo
   from public.asistencias a join public.alumnos al on al.id = a.alumno_id
   where al.codigo = 'TEST22' and a.semana_numero = 2),
  'validado|sin foto|Asistió sin foto: Sus padres no autorizan fotos',
  'queda validada, sin foto y con la nota'
);
select is(
  (select tabla || '|' || accion || '|' || (detalle ->> 'estado') from public.registro_acciones order by id desc limit 1),
  'asistencias|INSERT|validado',
  'queda en el registro de cambios aunque la semana no tuviera fila'
);

-- Una falta se puede cambiar a asistencia sin foto
update public.asistencias set estado = 'inasistencia'
where alumno_id = (select id from public.alumnos where codigo = 'TEST22') and semana_numero = 3;
insert into public.asistencias (ciclo_id, alumno_id, semana_numero, estado)
select c.ciclo_id, a.id, 3, 'inasistencia' from public.alumnos a join public.comunidades c on c.id = a.comunidad_id
where a.codigo = 'TEST22' on conflict do nothing;

set local role authenticated;
select lives_ok(
  $$select public.marcar_asistencia_sin_foto((select id from public.alumnos where codigo = 'TEST22'), 3)$$,
  'una falta pasa a asistencia sin foto'
);
-- No pisa una semana ya validada
select throws_like(
  $$select public.marcar_asistencia_sin_foto((select id from public.alumnos where codigo = 'TEST22'), 3)$$,
  '%ya está validada%',
  'una semana ya validada no se vuelve a marcar'
);
-- Otro guía no puede, ni un alumno de otra comunidad
select set_config('request.jwt.claims', '{"email": "guia.dos@ejemplo.com", "role": "authenticated"}', true);
select throws_ok(
  $$select public.marcar_asistencia_sin_foto((select id from public.alumnos where codigo = 'TEST22'), 4)$$,
  'P0002', null,
  'el guía de otra comunidad no puede marcarla'
);
-- Un catequista tampoco (lo de misa es solo del guía)
select set_config('request.jwt.claims', '{"email": "catequista.uno@ejemplo.com", "role": "authenticated"}', true);
select throws_ok(
  $$select public.marcar_asistencia_sin_foto((select id from public.alumnos where codigo = 'TEST22'), 4)$$,
  'P0002', null,
  'ni el catequista de su comunidad'
);
reset role;

-- Una foto que espera revisión no se reemplaza
insert into public.asistencias (ciclo_id, alumno_id, semana_numero, estado)
select c.ciclo_id, a.id, 5, 'pendiente' from public.alumnos a join public.comunidades c on c.id = a.comunidad_id
where a.codigo = 'TEST22' on conflict (alumno_id, actividad, semana_numero) do update set estado = 'pendiente';
select set_config('request.jwt.claims', '{"email": "guia.uno@ejemplo.com", "role": "authenticated"}', true);
set local role authenticated;
select throws_like(
  $$select public.marcar_asistencia_sin_foto((select id from public.alumnos where codigo = 'TEST22'), 5)$$,
  '%foto por revisar%',
  'una foto por revisar se valida en Revisión, no se reemplaza'
);
reset role;

-- Justificar una semana sin fila también queda en el registro (antes se escapaba)
set local role authenticated;
select public.justificar_falta((select id from public.alumnos where codigo = 'TEST22'), 6, 'Viaje');
reset role;
select is(
  (select accion || '|' || (detalle ->> 'estado') from public.registro_acciones order by id desc limit 1),
  'INSERT|justificada',
  'justificar una semana sin registro queda en el registro de cambios'
);

select * from finish();
rollback;
