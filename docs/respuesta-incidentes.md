# Qué hacer si se filtran datos o fotos

Mi Misa PS guarda nombres, asistencia y **fotos de menores con el rostro**. Esta guía dice qué hacer, en orden, si se sospecha que alguien vio, copió o cambió datos sin permiso: un celular del staff perdido o robado, una clave publicada por error, una foto que circula fuera de la app, cambios que nadie reconoce o un aviso de un proveedor.

No hace falta estar seguro para empezar: ante la duda, se sigue esta guía.

## 1. Avisar (primera hora)

- Quien lo detecte avisa **de inmediato** al administrador de la pastoral y a quien mantiene la app. No hay que esperar a entender qué pasó.
- Anotar desde el primer momento qué se vio, cuándo y quién avisó. Esa nota se usa en los pasos 4 y 5.
- No borrar nada «para limpiar»: los registros sirven para entender qué pasó.

## 2. Cortar el acceso (primeras horas)

Según lo que haya pasado:

| Situación | Qué hacer |
|---|---|
| Celular del staff perdido o robado | Administración → Staff → **Desactivar** a esa persona. Corta el acceso al instante, aunque la sesión siga abierta. La persona cambia su contraseña de Pastoral Digital. |
| Cuenta del staff usada por otra persona | Desactivarla igual que arriba, y avisar a quien mantiene Pastoral Digital ID. |
| Código de alumno filtrado | Mi comunidad → Asistencia → **nuevo código** para ese alumno. |
| Clave o secreto publicado (en el repo, un chat, una captura) | Rotarlo enseguida (ver la tabla de abajo) y después borrarlo de donde quedó. |
| Muchos intentos con códigos equivocados | Lo avisa el Resumen del admin. Revisar si siguen y, si hace falta, cerrar el formulario a mano (Administración → Ciclo → «Cerrado»). |

### Claves que se pueden rotar

| Clave | Dónde se cambia | Después |
|---|---|---|
| Claves secretas de Supabase | Supabase → Project Settings → API Keys | Actualizar las que la usan: la clave de Vault `avisos_clave` y los secretos de GitHub Actions |
| Token de R2 de las fotos | Cloudflare → R2 → Manage API tokens | Actualizar los secretos `R2_*` de las Edge Functions y volver a desplegar `subir-foto` y `ver-fotos` |
| Token de R2 de los respaldos | Cloudflare → R2 → Manage API tokens | Secretos `R2_RESPALDOS_*` de GitHub Actions |
| `PASTORAL_API_TOKEN` | Lo da quien mantiene Pastoral Digital | Secreto de la Edge Function `catequistas-pastoral` |
| Claves VAPID de los avisos | Generar otras (ver README) | Secretos de `enviar-avisos` y `NEXT_PUBLIC_VAPID_PUBLIC_KEY` en Vercel. Todos deben volver a activar los avisos |
| `RESPALDO_CLAVE` | Secreto de GitHub Actions | Los respaldos viejos se siguen abriendo con la clave anterior: guardarla aparte |

La clave publishable de Supabase (`sb_publishable_…`) es pública por diseño: no hace falta rotarla.

## 3. Entender qué pasó (primer día)

- **Registro de cambios** (Administración → Reportes): quién dio de alta o de baja, cambió códigos, comunidades o el ciclo, y justificó faltas.
- **Revisiones**: cada asistencia guarda quién la validó o rechazó y cuándo (`revisado_por`, `revisado_en`).
- **Supabase → Logs**: inicios de sesión (Auth), llamadas a las Edge Functions y errores.
- **Cloudflare R2 → Metrics**: si hubo descargas fuera de lo normal.
- Responder, por escrito: ¿qué datos? ¿De cuántos alumnos? ¿Desde cuándo? ¿Ya está cortado?

## 4. Avisar a quien corresponde (dentro de las 48 horas)

- **Pastoral y dirección del colegio**: con lo que se sabe hasta el momento.
- **Autoridad Nacional de Protección de Datos Personales** (Ministerio de Justicia): el reglamento de la Ley 29733 pide comunicarle los incidentes de seguridad que afecten datos personales en un plazo corto, de 48 horas. Esto lo decide y lo hace el colegio; conviene confirmar el plazo y el formato con quien vea lo legal.
- **Familias de los alumnos afectados**: qué pasó, qué datos, qué se hizo y a quién escribir (`pastoral@ps.edu.pe`). Lo decide el colegio, con un mensaje claro y sin tecnicismos.

## 5. Cerrar

- Corregir la causa: un permiso, un error en la app o una práctica (por ejemplo, compartir capturas del panel).
- Anotar qué pasó, qué se hizo y qué se cambió, con fechas.
- Revisar esta guía si algo no sirvió.
