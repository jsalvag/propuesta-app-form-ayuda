# Brief Inicial: App Form Ayuda

## Objetivo

Crear una PWA offline-first para registrar personas afectadas por la emergencia, tomando como base la planilla fisica existente y permitiendo sincronizar los datos con una base central cuando haya conexion a internet.

La aplicacion debe funcionar en la mayor cantidad posible de dispositivos y sistemas operativos, incluyendo Android, iOS, Windows y Linux, siempre que cuenten con un navegador moderno.

## Contexto

La zona afectada presenta problemas importantes de conectividad. La herramienta debe permitir que voluntarios carguen informacion en campo sin depender de internet continuo.

El volumen esperado puede ser muy alto, por lo que no se recomienda depender de plataformas con limites bajos de envios mensuales. La solucion debe poder iniciar con bajo costo y escalar si la operacion crece.

## Usuarios

- Voluntarios de campo que registran personas afectadas.
- Coordinadores que habilitan voluntarios y supervisan la carga.
- Administradores que consultan, exportan y respaldan los datos.

## Alcance Del Piloto

El piloto debe validar:

- Uso offline real en distintos dispositivos.
- Captura de registros persona por persona.
- Captura de GPS desde el navegador.
- Sincronizacion manual y automatica cuando vuelve la conexion.
- Control basico de acceso para voluntarios.
- Exportacion a Excel.
- Deteccion inicial de duplicados o registros repetidos.

Parametros sugeridos del piloto:

- Duracion: 1 a 2 dias.
- Voluntarios: 3 a 5.
- Registros objetivo: 100 a 500.
- Zonas: 1 o 2 puntos de prueba.
- Dispositivos: Android, iOS, Windows y Linux disponibles.

## Modelo De Registro

Decision tomada: 1 registro equivale a 1 persona.

Esto permite buscar, filtrar, corregir, exportar y detectar duplicados de forma mas simple que si cada registro representara una planilla completa.

## Campos Del Formulario

Campos visibles para el voluntario:

- Fecha.
- Numero de lista.
- Zona de origen.
- Punto de registro.
- Elaborado por.
- Nombres.
- Apellidos.
- C.I.
- Edad.
- Telefono.
- Parroquia.
- Ref. GF.
- Observaciones.

Campos tecnicos automaticos:

- ID local del registro.
- ID del dispositivo.
- ID del voluntario.
- Fecha y hora de creacion local.
- Fecha y hora de sincronizacion.
- Estado de sincronizacion.
- Latitud.
- Longitud.
- Precision GPS.
- Fecha y hora de captura GPS.
- Estado de permiso GPS.
- Version del formulario.

## Reglas Iniciales De Validacion

- C.I. opcional, porque puede no estar disponible durante la emergencia.
- Telefono opcional pero recomendado.
- GPS solicitado desde el piloto, pero no debe bloquear la carga si falla o si el usuario no concede permiso.
- No bloquear duplicados durante la carga offline.
- Detectar posibles duplicados al sincronizar o desde el panel administrativo.
- Evitar fotos o archivos en la primera version para reducir costo, peso y complejidad.

## Offline First

La aplicacion debe funcionar aunque no haya conexion.

Comportamiento esperado:

- La PWA carga una vez con internet y queda disponible para uso posterior.
- Los registros se guardan localmente en IndexedDB.
- Cada registro queda en una cola de sincronizacion.
- El usuario puede ver registros pendientes, sincronizados y con error.
- La aplicacion intenta sincronizar automaticamente cuando detecta conexion.
- Debe existir un boton manual de "Sincronizar ahora".

Nota sobre iOS: la PWA puede funcionar offline, pero la sincronizacion en segundo plano es menos confiable que en Android o escritorio. Por eso la sincronizacion manual debe ser clara y visible.

## GPS

La captura GPS se incluye desde el piloto.

Datos a guardar:

- Latitud.
- Longitud.
- Precision estimada.
- Timestamp de captura.
- Estado del permiso.
- Mensaje de error si no fue posible capturar ubicacion.

Consideraciones:

- En telefonos, el GPS puede ser preciso si el usuario concede permisos.
- En Windows o Linux, la ubicacion puede ser aproximada o no estar disponible.
- El formulario debe permitir continuar aunque GPS falle.
- Se debe conservar informacion manual de zona, parroquia y punto de registro para complementar o reemplazar el GPS.

## Acceso De Voluntarios

Problema: no existe un registro centralizado ni una estructura formal de voluntarios.

Solucion propuesta para piloto: acceso por codigos de invitacion.

Flujo:

- Un administrador o coordinador genera codigos de invitacion.
- Cada voluntario recibe un codigo por WhatsApp u otro canal.
- El voluntario entra a la PWA, coloca nombre, telefono y codigo.
- La app registra ese dispositivo como voluntario autorizado.
- Cada registro queda asociado al voluntario y al dispositivo.
- Si un codigo se filtra o se usa indebidamente, se puede bloquear.

Para el piloto se recomienda iniciar con codigos pre-generados manualmente. En una version posterior se puede agregar gestion completa de coordinadores.

## Exportacion

Requisito confirmado: exportacion solo a Excel.

La app debe generar archivos `.xlsx` desde el panel administrativo.

Advertencia: Excel tiene un limite de 1.048.576 filas por hoja. Para produccion con millones de registros, la exportacion debe permitir separar archivos por fecha, zona, parroquia, punto de registro o lotes.

## Arquitectura Recomendada

Stack sugerido:

- Frontend PWA: Cloudflare Pages.
- API de sincronizacion: Cloudflare Workers.
- Base central: Cloudflare D1.
- Base local offline: IndexedDB en el navegador.
- Exportacion Excel: generacion `.xlsx` desde el backend o desde el panel administrativo.

Flujo de datos:

```text
Dispositivo del voluntario
PWA instalada o abierta en navegador
IndexedDB local offline
Cola de sincronizacion
Cloudflare Worker API
Cloudflare D1
Panel administrativo
Exportacion Excel
```

## Costos Iniciales

Piloto cerrado:

```text
USD 0/mes
```

Produccion minima recomendada antes de abrir a carga real:

```text
USD 5/mes
```

Componentes:

- Cloudflare Pages: USD 0.
- Workers Free: USD 0 para piloto, con limites diarios.
- Workers Paid: desde USD 5/mes.
- D1 incluido con limites amplios en Workers Paid.
- Dominio propio opcional: aproximadamente USD 10 a 15 por ano.

## Motivo De La Recomendacion

Cloudflare Pages + Workers + D1 permite iniciar gratis, escalar a bajo costo y evitar limites bajos por cantidad de formularios enviados.

Ventajas:

- Frontend estatico rapido y gratuito.
- API serverless de bajo costo.
- Base SQL centralizada.
- Buen margen para millones de registros si se disena correctamente.
- Sin dependencia de una app nativa por sistema operativo.

## Riesgos

- La sincronizacion offline debe estar muy bien probada para evitar perdida de datos.
- En iOS, la experiencia PWA puede tener limitaciones frente a Android.
- GPS puede fallar o ser impreciso segun dispositivo y permisos.
- Si los codigos de invitacion se comparten sin control, puede entrar gente no autorizada.
- Excel no es adecuado como formato unico para millones de registros; sirve para exportaciones por lotes.
- La deteccion de duplicados debe tratarse como apoyo operativo, no como bloqueo absoluto.
- Si el volumen crece muy rapido, se debe monitorear uso y pasar a Workers Paid antes de alcanzar limites del plan gratis.

## Funcionalidades MVP

- Pantalla de acceso por codigo de invitacion.
- Registro local de voluntario/dispositivo.
- Formulario de persona afectada.
- Captura GPS.
- Guardado offline en IndexedDB.
- Lista de registros pendientes de sincronizacion.
- Sincronizacion manual.
- Sincronizacion automatica cuando la app este abierta y detecte conexion.
- API central para recepcion de registros.
- Base D1 con registros sincronizados.
- Panel administrativo basico.
- Exportacion Excel `.xlsx`.
- Bloqueo simple de codigos o voluntarios.

## Proximos Pasos

- Confirmar nombre publico de la app.
- Confirmar campos obligatorios y opcionales.
- Definir quien actuara como administrador del piloto.
- Definir si los codigos de invitacion seran pre-generados o creados desde un panel.
- Crear prototipo navegable.
- Probar instalacion PWA en Android, iOS, Windows y Linux.
- Probar carga offline real con modo avion.
- Probar recuperacion y sincronizacion tras volver la conexion.
- Validar exportacion Excel.
- Preparar decision de paso a Workers Paid antes de carga masiva.
