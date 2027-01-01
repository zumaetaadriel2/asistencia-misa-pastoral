# Qué hacer si algo deja de funcionar

Guía para el administrador de Mi Misa PS. Si lo que pasó es que alguien vio, copió o cambió datos sin permiso, la guía es otra: [respuesta-incidentes.md](respuesta-incidentes.md).

## Primero, lo más importante

- **Nadie pierde su asistencia por una falla.** Un guía puede marcar «Asistió sin foto» en cualquier semana, también después del cierre.
- **El reloj que importa es el jueves a las 00:05**: a esa hora se cierra la semana y quien no envió foto queda con falta. Si los alumnos no pudieron enviar, frénalo antes (ver «Frenar el cierre»).
- Mensaje para los grupos de WhatsApp: «La app está con problemas. Tomen su foto en la misa igual y guárdenla; les avisamos cuándo subirla. Nadie quedará con falta por esto».

## ¿Qué está fallando?

| Lo que se ve | Causa probable | Qué hacer |
|---|---|---|
| A un alumno no le sube la foto | Su señal | Nada: la app guarda la foto y reintenta sola. Que la abra cuando tenga señal |
| «Hubo demasiados intentos…» a muchos a la vez, en el colegio | 30 códigos mal escritos en 15 minutos desde el mismo WiFi | Que usen datos móviles o esperen 15 minutos. Escanear el QR de la tarjeta evita escribir mal el código |
| La página no abre para nadie | Vercel o el dominio | Revisar [vercel-status.com](https://www.vercel-status.com). Si empezó justo después de publicar una versión: «Volver a la versión anterior» |
| La página abre, pero ningún código funciona ni carga el panel | Supabase caído o en pausa | Revisar [status.supabase.com](https://status.supabase.com) y el panel de Supabase. Si dice «Paused», tocar **Restore project** |
| Los códigos funcionan, pero no suben ni se ven las fotos | Cloudflare R2 | Revisar [cloudflarestatus.com](https://www.cloudflarestatus.com). Si no hay una falla general, revisar si venció el token de R2 |
| El staff no puede entrar | Pastoral Digital ID | Quien ya tiene la sesión abierta sigue trabajando: **que no toque «Salir»**. Avisar a quien mantiene Pastoral Digital |
| «Sin acceso» a una sola persona | Está desactivada o cambió su ID en Pastoral Digital | Revisarla en Administración → Staff |
| No llegan los avisos | Avisos push | No urge: la asistencia funciona igual. Avisar por WhatsApp mientras tanto |

## Frenar el cierre del jueves

Si los alumnos no pudieron enviar su foto durante buena parte del fin de semana:

1. **Antes del jueves a las 00:05**: Administración → Ciclo → formulario en **«Cerrado»**. Con eso la semana no se cierra sola y nadie queda con falta.
2. Los guías marcan a quienes fueron: Mi comunidad → Asistencia → tocar la semana → **«Asistió sin foto»**.
3. **Desde el jueves, y antes del sábado a las 19:00**: volver a poner el formulario en **«Automático»**. Si se olvida, el fin de semana siguiente nadie podrá enviar.
4. Cuando los guías terminen: Administración → Reportes → **cerrar esa semana** a mano. Así quien no fue queda con falta; esa semana ya no se cierra sola.

Si ya pasó el jueves y se marcaron las faltas, no hay que deshacer nada: «Asistió sin foto» también corrige una falta.

## Volver a la versión anterior

Si la app falla justo después de publicar una versión: Vercel → el proyecto → **Deployments** → la versión anterior → «⋯» → **Instant Rollback**. Tarda segundos y no toca los datos.

La base **no** vuelve atrás con eso. Si la versión nueva traía una migración, avisar a quien mantiene la app antes de hacerlo.

Después del rollback, Vercel deja de publicar sola las versiones nuevas: cuando esté el arreglo, hay que promoverlo a mano (**Promote to Production**).

## Restaurar la base de datos

Solo si los datos se perdieron o se dañaron de verdad. El respaldo es semanal (martes de madrugada), así que se pierde lo que pasó desde el último martes. Las **fotos no están en el respaldo**: siguen en Cloudflare y se vuelven a ver solas.

Se restaura **siempre en un proyecto nuevo de Supabase**, nunca encima del que falló: así el viejo queda para revisar qué pasó.

Hace falta: `RESPALDO_CLAVE`, acceso a las cuentas de Cloudflare, Supabase, Vercel, GitHub y Pastoral Digital, y una computadora con el repositorio, Node y Docker.

1. **Descargar el respaldo** más reciente: Cloudflare → R2 → `asistencia-respaldos` → `AAAA-MM-DD.tar.gz.gpg`.
2. **Abrirlo** en una carpeta fuera del repositorio (en Windows, desde Git Bash, que ya trae `gpg`):

   ```bash
   gpg --decrypt AAAA-MM-DD.tar.gz.gpg > respaldo.tar.gz
   tar xzf respaldo.tar.gz
   ```

3. **Crear el proyecto nuevo** en Supabase (São Paulo) y aplicar las migraciones, como en el paso 1 de «Despliegue» del [README](../README.md#despliegue). Esto crea las tablas, los permisos y las **7 tareas automáticas** (el cierre del jueves, la limpieza y los avisos), que no vienen en el respaldo.
4. **Cargar los datos**, en la carpeta del respaldo. La cadena de conexión está en Supabase → Connect → *Session pooler*:

   ```bash
   docker run --rm -v "${PWD}:/r" -w /r postgres:17 psql "<cadena-de-conexión>" -v ON_ERROR_STOP=1 --single-transaction -c "delete from public.ajustes; delete from public.latido;" -f datos-app.sql
   ```

   Es todo o nada: si algo falla, no queda nada a medias. En Git Bash, anteponer `MSYS_NO_PATHCONV=1`. Los respaldos anteriores a la v2.10.0 no traen `datos-app.sql`: hay que pedir ayuda a quien mantiene la app.
5. **Comprobar** en el SQL Editor (deben salir los alumnos y 7 tareas):

   ```sql
   select (select count(*) from public.alumnos) as alumnos,
          (select count(*) from public.asistencias) as asistencias,
          (select count(*) from cron.job) as tareas;
   ```

6. **Volver a configurar** lo que no está en la base, con los pasos del «Despliegue» del README:
   - paso 2: secretos y las 4 Edge Functions, con las **mismas** claves VAPID (si cambian, todos tienen que volver a activar los avisos);
   - paso 3: login con Pastoral Digital, el hook y las URL. En Pastoral Digital hay que agregar la redirect URI del proyecto nuevo;
   - paso 6: las variables de Vercel con la URL y la clave del proyecto nuevo, y volver a publicar;
   - paso 7: los dos secretos de Vault, para los avisos;
   - paso 8: los secretos `SUPABASE_*` de GitHub Actions, para el latido y el respaldo.

   El paso 4 (primer administrador) no hace falta: el staff viene en el respaldo y entra con su misma cuenta.
7. **Probar** antes de avisar: entrar con un código, enviar una foto y validarla.
8. **Borrar** de la computadora el respaldo descargado y los `.sql`: tienen datos de menores.

## Para que esto funcione el día que haga falta

- **Dos administradores** activos, como mínimo.
- **`RESPALDO_CLAVE` guardada en dos lugares** (por ejemplo, un gestor de contraseñas y un sobre en la pastoral). Sin ella el respaldo no se puede abrir.
- **En vacaciones**, un commit cada menos de 60 días: si no, GitHub apaga el latido y el respaldo, y Supabase puede pausar el proyecto.
- **Una vez al año**, al preparar el ciclo, comprobar que haya un respaldo reciente en Cloudflare y que se abra con la clave.
