-- =============================================
-- v2.2.0: el staff se reconoce por su ID de Pastoral Digital, no por el correo
-- =============================================
-- Antes, staff_actual_id() buscaba el correo de la sesión en public.staff. Si alguien lograba
-- entrar con una sesión que llevara el correo de otra persona (por ejemplo, una cuenta de
-- Pastoral Digital con ese correo sin verificar), tenía sus permisos, incluso de administrador.
--
-- Ahora se compara el ID de la cuenta de Pastoral Digital con la que se entró (auth.identities,
-- provider_id, el `sub` de su login) con staff.pastoral_id, que se guarda al darla de alta desde
-- su lista (dar_de_alta_staff). Ese ID es único y no se puede cambiar: un correo copiado ya no
-- da acceso, y quien cambia su correo en Pastoral Digital no lo pierde.
--
-- Supabase no deja dos cuentas con el mismo correo: si llega otra cuenta de Pastoral Digital con
-- un correo ya registrado y marcado como verificado, la vincula a la cuenta existente. Por eso,
-- si la cuenta tiene vinculada alguna otra identidad de Pastoral Digital además de la dada de
-- alta, no entra (falla cerrado) hasta que se revise.
--
-- El correo solo sirve donde se permite entrar con correo (ajustes.permitir_login_correo), que
-- es únicamente el seed local. En producción está apagado.
--
-- Todo lo demás (es_admin, es_staff_de, puede_pasar_lista, mi_perfil_staff, las políticas RLS y
-- las Edge Functions) pasa por staff_actual_id(), así que no cambia.

create or replace function public.staff_actual_id()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select s.id
  from public.staff s
  where s.activo
    and (
      (
        exists (
          select 1
          from auth.identities i
          where i.user_id = auth.uid()
            and i.provider = 'custom:pastoral-digital-id'
            and i.provider_id = s.pastoral_id
        )
        and not exists (
          select 1
          from auth.identities i
          where i.user_id = auth.uid()
            and i.provider = 'custom:pastoral-digital-id'
            and i.provider_id is distinct from s.pastoral_id
        )
      )
      or (
        (select a.permitir_login_correo from public.ajustes a where a.id = 1)
        and lower(s.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      )
    )
  order by s.id
  limit 1;
$$;
