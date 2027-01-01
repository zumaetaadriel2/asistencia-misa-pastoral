# Changelog

Todos los cambios importantes de Mi Misa PS (Asistencia Misa Pastoral) se anotan aquí.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa
[versionado semántico](https://semver.org/lang/es/).

## [2.10.0] - 2026-12-31

### Añadido

- **QR en las tarjetas de códigos**: al escanearlo con la cámara, la app se abre con el código ya puesto y solo hay que tocar «Continuar». Evita los códigos mal escritos, que pueden bloquear 15 minutos el WiFi del colegio. El código no llega al servidor al abrir el enlace ni queda en la dirección.
- **Plan de emergencia** (`docs/plan-de-emergencia.md`): qué hacer si falla la app, Supabase, Cloudflare o Pastoral Digital, cómo frenar el cierre del jueves, volver a la versión anterior y restaurar un respaldo.
- Ayuda: qué hacer el día que se reparten los códigos y cuando la app no funciona.

### Cambiado

- El aviso de demasiados intentos sugiere usar los datos móviles si se está en el WiFi del colegio.

### Corregido

- **Restauración del respaldo**: los pasos de antes recuperaban los datos, pero no las 7 tareas automáticas (cierre del jueves y avisos). Los pasos nuevos se ensayaron completos, y el respaldo semanal incluye `datos-app.sql`, el archivo que usan.

## [2.9.0] - 2026-12-01

### Añadido

- **Misas cerca de ti**:
  - filtro «¿Cuándo?» (Todas · Empiezan pronto · Sábado · Domingo); con «Empiezan pronto» las iglesias se ordenan por la misa que empieza antes;
  - cada iglesia muestra «En 25 min» cuando su misa empieza pronto;
  - «Mi parroquia»: con la estrella, una iglesia queda siempre primera (se guarda solo en el celular);
  - funciona sin señal: muestra los últimos horarios guardados en el celular, con la fecha en que se guardaron.

### Cambiado

- La ayuda se abre dentro de la app: el staff la ve en el panel (menú «⋯» → «Ayuda»), sin salir del panel; los alumnos la tienen plegada al final de su pantalla.
- Misas cerca de ti carga al instante con la última lista guardada y muestra esqueletos en vez de «Cargando…».
- La política de privacidad menciona lo que «Misas cerca de ti» guarda en el celular.

## [2.8.0] - 2026-12-01

### Cambiado

- **Pantalla del código**:
  - el logo se achica mientras se escribe, para que el teclado no tape el campo;
  - el campo muestra puntos en vez de un código de ejemplo que se podía confundir con uno de verdad;
  - «Misas cerca» queda como enlace secundario.
- **Envío de la foto**, un paso a la vez: primero un botón grande «Tomar o elegir foto». «Enviar foto» aparece recién cuando hay una foto, en vez de un botón apagado.
- **Pantalla de «¡Foto enviada!»** más breve: la semana, su estado y hasta cuándo se puede reenviar.
- **«No soy yo»** pasa a ser un enlace discreto.
- **Textos de los recordatorios** más cortos.
- **Etiquetas de estado** con el mismo estilo en el historial, la catequesis y la pantalla de éxito.

## [2.7.0] - 2026-12-01

### Cambiado

- **Mi comunidad → Asistencia**:
  - Cada semana se puede tocar: muestra qué pasó y el motivo (antes, en el celular, el motivo no se veía) y, si corresponde, permite justificar o marcar «asistió sin foto».
  - Al guardar, solo cambia esa semana: la tabla ya no se recarga ni pierde el desplazamiento.
  - La leyenda de símbolos queda plegada arriba, y «sin registro» se ve como un guion punteado.
  - El código del alumno y «Dar código nuevo» se ven al tocar su nombre. «Imprimir códigos» y «Descargar Excel» pasan al botón «⋯».
  - En el celular caben más semanas.
- **Revisión**:
  - En el celular, «Rechazar» y «Validar» quedan siempre a la vista, abajo.
  - «Deshacer» flota sin mover la foto.
  - Al rechazar hay motivos rápidos, que se pueden editar.
  - «Resumen WhatsApp» ya no compite con «Validar».
- **Catequesis**: el botón atrás del celular vuelve de una sesión a la lista, en vez de salir de la app.
- **Menú del staff**:
  - La sección activa se marca también con una píldora.
  - «Ayuda» y «Salir» pasan al botón «⋯», para no salir sin querer.
- Las pestañas de Mi comunidad y Catequesis usan el mismo estilo que Administración.

### Añadido

- Aviso de «Sin conexión» en el panel del staff.
- Vibración corta al validar, rechazar y pasar lista (en Android, si el celular no tiene activado «reducir movimiento»).

## [2.6.0] - 2026-12-01

### Cambiado

- Administración → Staff más limpio: cada persona muestra solo las comunidades donde está, como etiquetas «Guía» y «Catequista». Para cambiarlas, «Editar comunidades» abre una ventana con cada comunidad y la opción «— / Guía / Catequista». Hacer o quitar administrador y desactivar pasan al menú «⋯».
- Agregar desde Pastoral Digital: filas más cortas, el buscador queda fijo arriba, un filtro «Por dar de alta / Todos» y un solo scroll.
- Pantallas de carga con la forma del contenido (esqueletos) en vez de círculos girando, y una pantalla con el logo al abrir la app.
- Mismo estilo en toda Administración para lo elegido, lo inactivo, los avisos y las listas vacías. Las listas vacías dicen qué hacer, por ejemplo «Ir a Ciclo».
- Reportes avisa por qué los botones están desactivados cuando el ciclo todavía no tiene semanas.

### Corregido

- Si fallaba la carga de Staff, Comunidades, Ciclo o Alumnos, la pantalla se quedaba cargando para siempre. Ahora muestra el error con «Reintentar».
- Los enlaces «Ver asistencia» del Resumen son más fáciles de tocar en el celular.
- Los errores técnicos en inglés (servidor caído, sin conexión) ya no aparecen en pantalla: se muestra un mensaje claro en español. Los mensajes propios de la app se siguen mostrando.

### Añadido

- Páginas propias para un error inesperado (con «Reintentar») y para una dirección que no existe.

## [2.5.0] - 2026-11-30

### Añadido

- Mi comunidad → Asistencia: al tocar una falta, además de justificarla, el guía puede marcar que el alumno **asistió sin foto** (por ejemplo, si sus padres no autorizan las fotos). La semana cuenta como asistencia, como una foto validada, y queda en el registro de cambios.

### Corregido

- El registro de cambios también anota las faltas justificadas de semanas que todavía no tenían registro.

## [2.4.0] - 2026-11-29

### Cambiado

- Las fotos se guardan un año: cada una se borra sola a los 365 días de subirla (regla de ciclo de vida del almacén de fotos). Se conservan la asistencia y la detección de fotos repetidas.
- Si una foto ya no está, el panel muestra «Foto no disponible» en lugar de una imagen rota.
- La política de privacidad y la ayuda dicen cuánto tiempo se guardan las fotos.

### Añadido

- Modelo de autorización para los padres (`docs/autorizacion-fotos.md`), para imprimir o pasar a un formulario.

## [2.3.0] - 2026-11-29

### Añadido

- Registro de cambios en Administración → Reportes: quién dio de alta o de baja a alguien del staff o a un alumno, cambió un código, una comunidad o el ciclo, justificó una falta o pasó una foto a otro alumno, y cuándo. Solo lo ven los administradores y nunca guarda los códigos.
- Ayuda → «Si pierdes tu celular»: qué hacer y cómo el administrador corta el acceso al instante.
- Plan ante filtraciones de datos o fotos (`docs/respuesta-incidentes.md`): avisar, cortar el acceso, rotar claves y a quién avisar.

### Seguridad

- El panel cierra la sesión si no se abrió en 14 días en ese celular.
- Dependencias sin avisos de seguridad (`npm audit`): `uuid` dentro de ExcelJS pasa a la 11.1.1.

### Cambiado

- La política de privacidad menciona el registro de cambios.

## [2.2.0] - 2026-11-28

### Seguridad

- El staff se reconoce por el ID de su cuenta de Pastoral Digital y ya no por el correo: una cuenta con el correo de otra persona no recibe sus permisos, y cambiar el correo en Pastoral Digital no quita el acceso.
- Si a una cuenta del staff se le vincula otra identidad de Pastoral Digital, deja de entrar hasta que se revise.

## [2.1.0] - 2026-11-27

### Seguridad

- Los códigos equivocados ya no pueden dejar a todos los alumnos sin enviar su foto: el bloqueo de 15 minutos sigue siendo por conexión (30 errores), y el bloqueo general solo se activa como freno de emergencia, con 20.000 intentos en 15 minutos (antes bastaban 3.000).
- El inicio de sesión solo muestra mensajes propios de la app: un enlace a `/login` con un texto inventado ya no aparece en pantalla.

### Añadido

- Administración → Resumen avisa cuando hay muchos intentos con códigos equivocados en la última hora (desde 300) y si el freno de emergencia está bloqueando a todos.

## [2.0.1] - 2026-11-26

### Seguridad

- Cabeceras de seguridad en todas las páginas: política de contenido (CSP) que solo deja cargar scripts de la propia app y conectarse a Supabase y R2, y que impide meter la app dentro de otra página; además `X-Content-Type-Options`, `Referrer-Policy` y `Permissions-Policy`.
- La subida de fotos a R2 solo acepta un archivo del tamaño que declaró el celular, como máximo 1 MB (el tamaño va firmado en la URL).
- Cada alumno puede preparar como máximo 20 envíos de foto en 24 horas. Si pasa el límite, ve «Enviaste demasiadas fotos hoy».
- Next.js 16.4.6, que corrige avisos de seguridad de la 16.4.3.
- Los workflows de GitHub corren solo con permiso de lectura del repositorio.

## [2.0.0] - 2026-11-19

### Cambiado

- El staff entra **solo con Pastoral Digital ID**. Ya no hay botón de Google.
- Sin autoaprovisionamiento: solo puede entrar quien el administrador dio de alta antes.
- Administración → Staff: «Agregar desde Pastoral Digital» muestra la lista de catequistas de Pastoral Digital (sin logística), con buscador, y da de alta a cada persona con el rol elegido. Quien ya estaba en el staff con el mismo correo queda vinculado, sin cambiar su rol.
- La ayuda y la política de privacidad explican el nuevo inicio de sesión y qué se guarda al dar de alta.

### Añadido

- Función `catequistas-pastoral`, que consulta la API interna de Pastoral Digital desde el servidor (su token nunca llega al navegador).

### Eliminado

- El inicio de sesión con Google y la variable `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.
- Agregar staff escribiendo un correo a mano.

### Seguridad

- El administrador ya no puede insertar staff ni cambiar su correo directamente en la base: el alta solo pasa por la función, que comprueba que la persona esté en la lista de Pastoral Digital.

## [1.15.0] - 2026-11-18

### Añadido

- Botón «Entrar con Pastoral Digital ID» en el login del staff, además de Google. Solo entra quien tenga su correo registrado como staff de la pastoral.

### Cambiado

- La ayuda y la política de privacidad mencionan el inicio de sesión con Pastoral Digital ID.

## [1.14.0] - 2026-11-13

### Añadido

- Resumen para guías en Mi comunidad, la pestaña que abre:
  - asistencia a misa de la última semana cerrada y comparación con la anterior;
  - cuántos ya enviaron su foto en la semana en curso;
  - fotos por revisar y desde cuándo esperan;
  - catequesis del ciclo;
  - alumnos con 3 o más faltas seguidas;
  - tendencia semana a semana.
- Solo incluye las comunidades donde la persona es guía, con las mismas reglas que el Resumen del administrador y el Excel.
- Consulta `resumen_guia` en la base.

### Cambiado

- Mi comunidad tiene dos pestañas para el guía: «Resumen» y «Asistencia» (la matriz de siempre).
- La ayuda para guías explica el Resumen.

## [1.13.0] - 2026-11-11

### Añadido

- Subida de la foto a prueba de mala señal:
  - cada paso se vuelve a intentar solo y lo ya hecho no se repite;
  - sin señal, la app espera y la envía sola cuando vuelve la conexión;
  - la foto queda guardada en el celular hasta enviarla. Si se cierra la app, al abrirla se ofrece «Tienes una foto sin enviar».

### Cambiado

- La ayuda y la política de privacidad explican que la foto sin enviar queda guardada en el celular y cuándo se borra.

### Corregido

- Si la confirmación de la foto llegaba pero se perdía la respuesta, al reintentar ya no sale «ya tienes registro»: cuenta como enviada.

## [1.12.0] - 2026-11-11

### Añadido

- Aviso push al alumno cuando rechazan su foto, para que mande otra a tiempo. Llega unos minutos después del rechazo (pasado el tiempo de «Deshacer»), solo si todavía puede reenviarla (hasta el miércoles a las 11:59 p. m.) y si activó los avisos. Dice que entre a ver el motivo, sin el motivo.

### Cambiado

- «Recordatorios», la ayuda y la política de privacidad mencionan el aviso de foto rechazada.

## [1.11.0] - 2026-11-09

### Cambiado

- La pantalla del alumno cabe en un solo vistazo: la semana y la foto van arriba, y «Tus semanas», «Tu catequesis» y «Recordatorios» quedan como filas de una línea que se abren con un toque.
- «Tu progreso» pasa a una línea junto al saludo. El detalle está dentro de «Tus semanas».
- Los consejos para la foto se reducen a una línea, «Que se vea tu rostro dentro de la iglesia», y el resto va en «Ver más».
- «Tus semanas» muestra las 6 más recientes, con «Ver todas».
- «Empieza tu racha este domingo» pasa a «Empieza tu racha esta semana».

### Corregido

- En iPhone con la app instalada, el contenido ya no pasa por debajo de la hora al hacer scroll.

## [1.10.0] - 2026-11-09

### Añadido

- Avisos push para el alumno, que él mismo activa en «Recordatorios»: el sábado a las 7 p. m., cuando abre el envío, y el domingo a las 8 a. m. y el lunes a las 6 p. m. solo si todavía no envió su foto. En iPhone funcionan con la app instalada.
- Aviso push para el guía, que se activa con la campana del encabezado: el lunes a las 8 p. m., si tiene fotos por revisar.
- Función `enviar-avisos`, que manda los avisos a las horas programadas.

### Cambiado

- La política de privacidad explica qué se guarda al activar los avisos y qué recuerda el celular.

### Seguridad

- Solo se aceptan direcciones de los servicios de avisos reales (Google, Apple, Mozilla y Microsoft).
- Al cambiar de alumno o cerrar sesión, se quitan los avisos de ese celular.

## [1.9.0] - 2026-11-08

### Añadido

- Consejos para la foto antes de subirla. Que se vea el rostro del alumno dentro de la iglesia y que sea de esa misa. Aparecen abiertos hasta la primera foto y después quedan plegados.
- «Tu progreso» en la pantalla del alumno: domingos seguidos y porcentaje del ciclo, con las mismas reglas que ve su guía.
- «Agregar al calendario»: un recordatorio cada sábado a las 7 p. m. (`/recordatorio-misa.ics`).
- Página de ayuda (`/ayuda`) con una guía rápida para alumnos y otra para guías. Se puede imprimir o guardar como PDF, una hoja cada una.
- Enlace «Ayuda» en los pies de página y en el encabezado del staff.

### Corregido

- La fecha de cierre ya no termina con doble punto («p. m..»).

### Cambiado

- «Tus semanas» ya no muestra su propio conteo: ahora lo da «Tu progreso», con el mismo cálculo que ve el guía.

## [1.8.0] - 2026-11-03

### Añadido

- Pestaña **Resumen** en Administración, la primera, con cómo va la pastoral de un vistazo:
  - asistencia a misa de la última semana cerrada y comparación con la anterior;
  - cuántos ya enviaron foto en la semana en curso;
  - fotos por revisar y desde cuándo esperan;
  - catequesis del ciclo;
  - tabla por comunidad, con enlace a su asistencia;
  - alumnos con 3 o más faltas seguidas, comunidades sin guía e iglesias sin horario;
  - tendencia de asistencia semana a semana.
- Consulta `resumen_admin` en la base, solo para administradores.
- "Ver asistencia" abre directamente la comunidad elegida (`/dashboard/comunidad?comunidad=ID`).
- Este `CHANGELOG.md`.

### Cambiado

- El administrador entra al Resumen al iniciar sesión. Los guías siguen entrando a Revisión y los catequistas a Catequesis.
- Las pestañas de Administración quedan en este orden: Resumen y Reportes primero, y lo de inicio de año (Ciclo, Comunidades, Staff, Alumnos y Misas) después.
- Con el formulario forzado en «Cerrado», el cierre automático de los jueves ya no marca faltas.

## [1.7.1] - 2026-10-28

### Seguridad

- Next.js y `eslint-config-next` actualizados de 16.2.10 a 16.4.3, que corrige avisos críticos de seguridad de Next.

## [1.7.0] - 2026-10-28

### Añadido

- Plantilla de iglesias en Excel (.xlsx), con:
  - columnas Sábado y Domingo;
  - lista desplegable de distritos;
  - hoja «Cómo llenar».
- Botón «Subir Excel» para importar iglesias. Pegar filas sigue funcionando.

### Cambiado

- Todos los reportes («Descargar Excel») salen como .xlsx de verdad, en vez de CSV.

## [1.6.0] - 2026-10-27

### Añadido

- Página pública de política de privacidad (`/privacidad`).
- Página «Cómo instalar» (`/instalar`), con los pasos de Android y iPhone y el botón de instalar.
- Las tarjetas impresas de códigos explican cómo instalar la app.

## [1.5.0] - 2026-10-27

### Cambiado

- La app instalada se llama «Mi Misa PS» y tiene un ícono propio, para no confundirla con Pastoral Digital.
- Accesos más ordenados a «Misas cerca»: un botón en la pantalla del código y un enlace dentro de la semana.

### Corregido

- El alumno puede volver a poner su código si entró por error al login del staff.
- El código del alumno funciona aunque en ese celular haya un guía o admin con sesión iniciada.

## [1.4.0] - 2026-10-27

### Añadido

- Página pública «Misas cerca de mí» (`/misas`): iglesias de la provincia de Trujillo con sus misas del fin de semana, ordenadas por distancia o filtradas por distrito.
- Pestaña Misas en Administración para cargar iglesias desde Excel y editarlas.

## [1.3.1] - 2026-10-25

### Corregido

- Límite de códigos equivocados más flexible para salones que comparten el WiFi del colegio: 30 por conexión y 3.000 en total.

## [1.3.0] - 2026-10-24

### Añadido

- Botón oficial de «Iniciar sesión con Google»: la ventana muestra el nombre de la app y no el dominio de Supabase.

## [1.2.0] - 2026-10-23

### Añadido

- Asistencia a catequesis:
  - sesiones con fecha;
  - pantalla para pasar lista;
  - resumen por comunidad;
  - reporte del ciclo.
- Función por comunidad: una persona puede ser guía en una comunidad y catequista en otra.
- El alumno ve su asistencia a catequesis.

## [1.1.1] - 2026-10-21

### Añadido

- El staff puede llegar al panel desde la app instalada.

## [1.1.0] - 2026-10-21

### Añadido

- Identidad visual de la Pastoral Mariana con tema claro y oscuro automático.
- Revisión:
  - visor de fotos;
  - atajos de teclado;
  - diseño para PC;
  - menú inferior en el celular.
- Búsqueda por nombre en asistencia, alumnos y staff.

### Cambiado

- Pantallas del alumno más claras, con los pasos para subir la foto y las fechas de cada semana.

## [1.0.0] - 2026-10-21

### Añadido

- Primera versión publicada:
  - el alumno entra con su código personal y sube la foto de la misa;
  - las fotos se guardan en Cloudflare R2, privadas;
  - revisión del staff tipo «Tinder», con avisos de fotos parecidas;
  - matriz de asistencia por comunidad, con justificaciones y códigos imprimibles;
  - Administración: ciclo, comunidades, staff, alumnos y reportes;
  - cierre automático de semanas y respaldo semanal cifrado.

[2.0.0]: https://github.com/zumaetaadriel2/asistencia-misa-pastoral/compare/v1.15.0...v2.0.0
[1.15.0]: https://github.com/zumaetaadriel2/asistencia-misa-pastoral/compare/v1.14.0...v1.15.0
[1.14.0]: https://github.com/zumaetaadriel2/asistencia-misa-pastoral/compare/v1.13.0...v1.14.0
[1.13.0]: https://github.com/zumaetaadriel2/asistencia-misa-pastoral/compare/v1.12.0...v1.13.0
[1.12.0]: https://github.com/zumaetaadriel2/asistencia-misa-pastoral/compare/v1.11.0...v1.12.0
[1.11.0]: https://github.com/zumaetaadriel2/asistencia-misa-pastoral/compare/v1.10.0...v1.11.0
[1.10.0]: https://github.com/zumaetaadriel2/asistencia-misa-pastoral/compare/v1.9.0...v1.10.0
[1.9.0]: https://github.com/zumaetaadriel2/asistencia-misa-pastoral/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/zumaetaadriel2/asistencia-misa-pastoral/compare/v1.7.1...v1.8.0
[1.7.1]: https://github.com/zumaetaadriel2/asistencia-misa-pastoral/compare/v1.7.0...v1.7.1
[1.7.0]: https://github.com/zumaetaadriel2/asistencia-misa-pastoral/compare/v1.6.0...v1.7.0
[1.6.0]: https://github.com/zumaetaadriel2/asistencia-misa-pastoral/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/zumaetaadriel2/asistencia-misa-pastoral/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/zumaetaadriel2/asistencia-misa-pastoral/compare/v1.3.1...v1.4.0
[1.3.1]: https://github.com/zumaetaadriel2/asistencia-misa-pastoral/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/zumaetaadriel2/asistencia-misa-pastoral/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/zumaetaadriel2/asistencia-misa-pastoral/compare/v1.1.1...v1.2.0
[1.1.1]: https://github.com/zumaetaadriel2/asistencia-misa-pastoral/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/zumaetaadriel2/asistencia-misa-pastoral/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/zumaetaadriel2/asistencia-misa-pastoral/releases/tag/v1.0.0
