-- Registro de cambios del staff: qué guarda, quién lo hizo y quién lo puede ver.
begin;
create extension if not exists pgtap with schema extensions;
select plan(13);

-- Nadie escribe a mano en el registro
select ok(not has_table_privilege('authenticated', 'public.registro_acciones', 'insert'), 'el staff no puede insertar en el registro');
select ok(not has_table_privilege('authenticated', 'public.registro_acciones', 'delete'), 'ni borrar filas');
select ok(not has_table_privilege('anon', 'public.registro_acciones', 'select'), 'un alumno no lo puede leer');

-- El admin desactiva a un guía y le da un código nuevo a un alumno
select set_config('request.jwt.claims', '{"email": "admin@ejemplo.com", "role": "authenticated"}', true);
set local role authenticated;
update public.staff set activo = false where email = 'guia.dos@ejemplo.com';
select public.regenerar_codigo((select id from public.alumnos where codigo = 'TEST22'));
reset role;

select is(
  (select staff_nombre || '|' || objeto || '|' || (detalle -> 'activo' ->> 'despues')
   from public.registro_acciones where tabla = 'staff' and accion = 'UPDATE' order by id desc limit 1),
  'Admin de Prueba|Guía Dos|false',
  'guarda quién desactivó a quién'
);
select is(
  (select detalle ->> 'codigo' from public.registro_acciones where tabla = 'alumnos' and accion = 'UPDATE' order by id desc limit 1),
  'cambiado',
  'del código nuevo solo guarda que cambió, nunca el código'
);
select ok(
  not exists (select 1 from public.registro_acciones where detalle::text ~ '"[A-HJKMNP-Z2-9]{6}"'),
  'ningún código de alumno queda en el registro'
);

-- Validar una foto no se registra; justificar una falta sí
select set_config('test.antes', (select count(*)::text from public.registro_acciones), true);
update public.asistencias set estado = 'validado'
where id = (select id from public.asistencias where estado = 'pendiente' order by id limit 1);
select is((select count(*) from public.registro_acciones)::text, current_setting('test.antes'), 'validar una foto no se registra (ya queda en revisado_por)');

update public.asistencias set estado = 'justificada', motivo = 'Viaje familiar'
where id = (select id from public.asistencias where estado <> 'justificada' order by id desc limit 1);
select is(
  (select accion || '|' || (detalle -> 'estado' ->> 'despues') from public.registro_acciones where tabla = 'asistencias' order by id desc limit 1),
  'UPDATE|justificada',
  'justificar una falta sí'
);

-- El alta desde Pastoral Digital guarda qué administrador la pidió
select public.dar_de_alta_staff('pd_nueva', 'nueva@ejemplo.com', 'Nueva Persona', 'guia',
  (select id from public.staff where email = 'admin@ejemplo.com'));
select is(
  (select staff_nombre || '|' || objeto from public.registro_acciones where tabla = 'staff' and accion = 'INSERT' order by id desc limit 1),
  'Admin de Prueba|Nueva Persona',
  'el alta desde Pastoral Digital dice qué admin la hizo'
);

-- Asignar a alguien a una comunidad guarda la comunidad y la función
insert into public.staff_comunidades (staff_id, comunidad_id, funcion)
values ((select id from public.staff where email = 'nueva@ejemplo.com'), (select min(id) from public.comunidades), 'catequista');
select ok(
  (select detalle ? 'comunidad' and detalle ->> 'funcion_actual' = 'catequista'
   from public.registro_acciones where tabla = 'staff_comunidades' order by id desc limit 1),
  'asignar a una comunidad guarda la comunidad y la función'
);

-- Un update que no cambia nada no deja fila
select set_config('test.antes', (select count(*)::text from public.registro_acciones), true);
update public.staff set activo = activo where email = 'admin@ejemplo.com';
select is((select count(*) from public.registro_acciones)::text, current_setting('test.antes'), 'un cambio que no cambia nada no se registra');

-- Solo el admin lo lee
select set_config('request.jwt.claims', '{"email": "guia.uno@ejemplo.com", "role": "authenticated"}', true);
set local role authenticated;
select is((select count(*) from public.registro_acciones), 0::bigint, 'un guía no ve el registro');
select set_config('request.jwt.claims', '{"email": "admin@ejemplo.com", "role": "authenticated"}', true);
select ok((select count(*) from public.registro_acciones) > 0, 'el admin sí');
reset role;

select * from finish();
rollback;
