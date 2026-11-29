-- =============================================
-- v2.3.0: registro de cambios del staff
-- =============================================
-- Guarda quién cambió qué y cuándo en lo que importa para la seguridad y para reclamos:
-- staff (alta, rol, activo), en qué comunidad está cada uno, alumnos (alta, baja, código nuevo,
-- nombre, comunidad), comunidades, ciclos (activar, fechas, formulario abierto o cerrado),
-- faltas justificadas y fotos pasadas a otro alumno. No guarda la revisión semanal de fotos:
-- eso ya queda en asistencias.revisado_por.
--
-- Lo escriben triggers (nadie puede insertar, cambiar ni borrar filas a mano) y solo lo lee el
-- administrador. Nunca guarda los códigos de los alumnos, solo que se cambiaron.

create table public.registro_acciones (
  id bigint generated always as identity primary key,
  creado_en timestamptz not null default now(),
  -- Quién lo hizo (null: el sistema, por ejemplo un proceso automático)
  staff_id bigint references public.staff on delete set null,
  -- Su nombre en ese momento, por si luego se borra
  staff_nombre text,
  tabla text not null,
  accion text not null check (accion in ('INSERT', 'UPDATE', 'DELETE')),
  -- A quién o a qué (nombre del alumno, del staff, de la comunidad...)
  objeto text,
  -- INSERT/DELETE: la fila; UPDATE: solo lo que cambió, como {campo: {antes, despues}}
  detalle jsonb not null default '{}'
);

create index registro_acciones_fecha_idx on public.registro_acciones (creado_en desc);

alter table public.registro_acciones enable row level security;

create policy "admin ve el registro"
  on public.registro_acciones for select to authenticated
  using (public.es_admin());

revoke all on public.registro_acciones from anon, authenticated;
grant select on public.registro_acciones to authenticated;

-- ---------------------------------------------
-- Trigger
-- ---------------------------------------------

create function public._registrar_accion()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_viejo jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end;
  v_nuevo jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end;
  v_fila jsonb := coalesce(v_nuevo, v_viejo);
  v_ignorar constant text[] := array['creado_en', 'actualizado_en', 'revisado_en'];
  v_detalle jsonb := '{}';
  v_campo text;
  v_actor bigint;
  v_objeto text;
begin
  if tg_op = 'UPDATE' then
    for v_campo in select jsonb_object_keys(v_nuevo) loop
      if v_campo <> all (v_ignorar) and v_viejo -> v_campo is distinct from v_nuevo -> v_campo then
        v_detalle := v_detalle || jsonb_build_object(
          v_campo, jsonb_build_object('antes', v_viejo -> v_campo, 'despues', v_nuevo -> v_campo)
        );
      end if;
    end loop;
    if v_detalle = '{}' then
      return null;
    end if;
  else
    v_detalle := v_fila - v_ignorar;
  end if;

  -- Los códigos de los alumnos nunca quedan en el registro
  if tg_op = 'UPDATE' and v_detalle ? 'codigo' then
    v_detalle := v_detalle || jsonb_build_object('codigo', 'cambiado');
  else
    v_detalle := v_detalle - 'codigo';
  end if;

  -- El alta desde Pastoral Digital la hace la Edge Function (service_role) en nombre del admin
  v_actor := coalesce(nullif(current_setting('app.actor_id', true), '')::bigint, public.staff_actual_id());

  v_objeto := case tg_table_name
    when 'staff' then v_fila ->> 'nombre'
    when 'alumnos' then v_fila ->> 'nombre_completo'
    when 'comunidades' then v_fila ->> 'nombre'
    when 'ciclos' then v_fila ->> 'nombre'
    when 'staff_comunidades' then (select s.nombre from public.staff s where s.id = (v_fila ->> 'staff_id')::bigint)
    when 'asistencias' then (select a.nombre_completo from public.alumnos a where a.id = (v_fila ->> 'alumno_id')::bigint)
  end;

  -- Datos para describir la acción sin volver a consultar
  if tg_table_name = 'staff_comunidades' then
    v_detalle := v_detalle || jsonb_build_object(
      'comunidad', (select c.nombre from public.comunidades c where c.id = (v_fila ->> 'comunidad_id')::bigint),
      'funcion_actual', v_fila -> 'funcion'
    );
  elsif tg_table_name = 'asistencias' then
    v_detalle := v_detalle || jsonb_build_object(
      'semana', v_fila -> 'semana_numero',
      'alumno_antes', (select a.nombre_completo from public.alumnos a where a.id = (v_viejo ->> 'alumno_id')::bigint)
    );
  elsif tg_table_name = 'alumnos' and tg_op = 'UPDATE' and v_detalle ? 'comunidad_id' then
    v_detalle := v_detalle || jsonb_build_object(
      'comunidad', (select c.nombre from public.comunidades c where c.id = (v_nuevo ->> 'comunidad_id')::bigint)
    );
  end if;

  insert into public.registro_acciones (staff_id, staff_nombre, tabla, accion, objeto, detalle)
  values (
    v_actor,
    (select s.nombre from public.staff s where s.id = v_actor),
    tg_table_name,
    tg_op,
    v_objeto,
    v_detalle
  );
  return null;
end;
$$;

revoke execute on function public._registrar_accion() from public, anon, authenticated;

create trigger registrar_staff
  after insert or update or delete on public.staff
  for each row execute function public._registrar_accion();

create trigger registrar_staff_comunidades
  after insert or update or delete on public.staff_comunidades
  for each row execute function public._registrar_accion();

create trigger registrar_alumnos
  after insert or update or delete on public.alumnos
  for each row execute function public._registrar_accion();

create trigger registrar_comunidades
  after insert or update or delete on public.comunidades
  for each row execute function public._registrar_accion();

create trigger registrar_ciclos
  after insert or update or delete on public.ciclos
  for each row execute function public._registrar_accion();

-- De las asistencias solo lo que hace una persona a mano: justificar (o quitar la justificación)
-- y pasar la foto a otro alumno. Validar o rechazar ya queda en revisado_por.
create trigger registrar_asistencias
  after update on public.asistencias
  for each row
  when (
    old.alumno_id is distinct from new.alumno_id
    or (old.estado = 'justificada') is distinct from (new.estado = 'justificada')
  )
  execute function public._registrar_accion();

-- ---------------------------------------------
-- Alta desde Pastoral Digital: quién la hizo
-- ---------------------------------------------
-- Igual que antes, con p_admin_id: el staff_id del administrador que la pidió (lo pasa la Edge
-- Function catequistas-pastoral), para que el registro diga quién dio de alta.

create or replace function public.dar_de_alta_staff(
  p_pastoral_id text,
  p_email text,
  p_nombre text,
  p_rol public.rol_staff,
  p_admin_id bigint default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_nombre text := trim(coalesce(p_nombre, ''));
  v_existente public.staff;
  v_id bigint;
begin
  if p_admin_id is not null then
    perform set_config('app.actor_id', p_admin_id::text, true);
  end if;

  if coalesce(trim(p_pastoral_id), '') = '' or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' or v_nombre = '' then
    return jsonb_build_object('ok', false, 'error', 'datos_invalidos');
  end if;

  if exists (select 1 from public.staff s where s.pastoral_id = p_pastoral_id) then
    return jsonb_build_object('ok', false, 'error', 'ya_registrado');
  end if;

  select * into v_existente from public.staff s where lower(s.email) = v_email;
  if found then
    if v_existente.pastoral_id is not null then
      return jsonb_build_object('ok', false, 'error', 'ya_registrado');
    end if;
    update public.staff
    set pastoral_id = p_pastoral_id, nombre = v_nombre
    where id = v_existente.id;
    return jsonb_build_object('ok', true, 'staff_id', v_existente.id, 'vinculado', true);
  end if;

  insert into public.staff (email, nombre, rol, pastoral_id)
  values (v_email, v_nombre, coalesce(p_rol, 'guia'), p_pastoral_id)
  returning id into v_id;

  return jsonb_build_object('ok', true, 'staff_id', v_id, 'vinculado', false);
end;
$$;

-- create or replace con un parámetro más crea otra función: se borra la de 4 parámetros
drop function public.dar_de_alta_staff(text, text, text, public.rol_staff);

revoke execute on function public.dar_de_alta_staff(text, text, text, public.rol_staff, bigint) from public, anon, authenticated;
grant execute on function public.dar_de_alta_staff(text, text, text, public.rol_staff, bigint) to service_role;
