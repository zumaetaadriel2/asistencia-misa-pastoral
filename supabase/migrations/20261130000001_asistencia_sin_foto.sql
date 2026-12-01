-- =============================================
-- v2.5.0: el guía puede marcar que un alumno asistió sin foto
-- =============================================
-- Para los alumnos cuyos padres no autorizan las fotos (docs/autorizacion-fotos.md), o cuando el
-- guía lo vio en misa: la semana queda «validada» sin envío de foto (envio_actual_id null), así
-- cuenta como asistencia en el porcentaje, el Resumen y el Excel, igual que una foto validada.
--
-- No reemplaza una foto que espera revisión (esa se valida en Revisión) ni una semana ya
-- validada. Queda en el registro de cambios, igual que justificar.

create function public.marcar_asistencia_sin_foto(p_alumno_id bigint, p_semana int, p_nota text default null)
returns bigint
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_staff_id bigint := public.staff_actual_id();
  v_nota text := nullif(trim(coalesce(p_nota, '')), '');
  v_ciclo_id bigint;
  v_id bigint;
begin
  if v_staff_id is null then
    raise exception 'No tienes permisos de staff.' using errcode = '42501';
  end if;
  if not public.es_staff_de_alumno(p_alumno_id) then
    raise exception 'Alumno no encontrado.' using errcode = 'P0002';
  end if;
  if p_semana is null or p_semana < 1 then
    raise exception 'Semana no válida.';
  end if;

  select c.ciclo_id into v_ciclo_id
  from public.alumnos a
  join public.comunidades c on c.id = a.comunidad_id
  where a.id = p_alumno_id;

  insert into public.asistencias (
    ciclo_id, alumno_id, actividad, semana_numero, estado, motivo, revisado_por, revisado_en
  )
  values (
    v_ciclo_id, p_alumno_id, 'misa', p_semana, 'validado',
    'Asistió sin foto' || coalesce(': ' || v_nota, ''), v_staff_id, now()
  )
  on conflict (alumno_id, actividad, semana_numero) do update
    set estado = 'validado',
        envio_actual_id = null,
        motivo = excluded.motivo,
        revisado_por = excluded.revisado_por,
        revisado_en = excluded.revisado_en
    where public.asistencias.estado in ('inasistencia', 'rechazado', 'justificada')
  returning id into v_id;

  if v_id is null then
    raise exception 'La semana % ya está validada o tiene una foto por revisar: revísala en Revisión.', p_semana;
  end if;

  return v_id;
end;
$$;

revoke execute on function public.marcar_asistencia_sin_foto(bigint, int, text) from public, anon;
grant execute on function public.marcar_asistencia_sin_foto(bigint, int, text) to authenticated;

-- ---------------------------------------------
-- Registro de cambios: también al crear la fila
-- ---------------------------------------------
-- justificar_falta y marcar_asistencia_sin_foto insertan la fila si la semana no tenía registro:
-- el trigger de antes solo miraba las actualizaciones.

drop trigger registrar_asistencias on public.asistencias;

create trigger registrar_asistencias
  after update on public.asistencias
  for each row
  when (
    old.alumno_id is distinct from new.alumno_id
    or (old.estado = 'justificada') is distinct from (new.estado = 'justificada')
    or (new.estado = 'validado' and new.envio_actual_id is null and old.estado is distinct from 'validado')
  )
  execute function public._registrar_accion();

create trigger registrar_asistencias_nuevas
  after insert on public.asistencias
  for each row
  when (new.estado = 'justificada' or (new.estado = 'validado' and new.envio_actual_id is null))
  execute function public._registrar_accion();
