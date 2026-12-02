## Edwin Alberto Chavarría Rojas Kai Leiva Chavarria Kendall Segura Arias

## Universidad CENFOTEC Proyecto Integrador 1

## Veronica Isabel Mora Lezcano Profesora:

## Septiembre 29, 2026 (actualizado en la entrega final – diciembre 2026)

> **Control de cambios (entrega final):** se alinearon las secciones 1.2 a 1.4 con el código final (NestJS y React + Bootstrap en lugar de Express y HTML plano, 8 colecciones reales, endpoints, roles y estados implementados). Se incorporan la autenticación/autorización con guards, el alcance por rol, las notificaciones automáticas, el informe de seguimiento y la arquitectura del frontend (sección 1.2.6). Las secciones 1.5 y 2 conservan el análisis funcional original; las diferencias con el código se resumen en `Matriz_de_Trazabilidad.md`.


## 1. Propósito y alcance del sistema

## 1.1 Propósito

SICEN es una aplicación web que permite al Ministerio de Educación Pública (MEP) automatizar y centralizar el levantamiento, registro, seguimiento y validación de la información estadística de los centros educativos públicos y privados del país. Sustituye el manejo manual de registros y el intercambio de información por distintos medios, que hoy generan inconsistencias, duplicidad de datos y largos periodos de procesamiento.

El sistema cubre el ciclo completo de un censo: la Jefatura de la DAE construye los formularios y configura el censo, los directores de los centros educativos completan y envían la información, los técnicos de la DAE la revisan (aceptan o devuelven para subsanación) y los supervisores consultan los resultados aceptados. Cada gestión queda registrada en un historial auditable.

En un escenario real, SICEN podría integrarse como un nuevo módulo de la plataforma ministerial. Por eso el diseño separa claramente el cliente, la API y los datos.

## 1.2 Arquitectura

## 1.2.1 Estilo arquitectónico

SICEN sigue un modelo cliente-servidor con arquitectura en tres capas. El navegador nunca accede directamente a la base de datos: toda comunicación pasa por una API REST que expone los recursos del sistema en formato JSON.

| Capa | Responsabilidad | Componentes (implementados) |
| --- | --- | --- |
| Presentación (cliente) | Interfaz de usuario, validaciones del lado del cliente y consumo asíncrono de la API. | React 19 + Vite, Bootstrap 5.3, React Router; páginas por rol (ver 1.2.6). |
| Lógica de negocio (servidor) | Autenticación, validación de datos, reglas del censo, transiciones de estado de censos y envíos, y registro de gestiones. | Node.js con NestJS 10 (TypeScript): módulos, controladores, servicios y DTO con class-validator. |
| Datos | Persistencia, consulta e integridad de la información. | MongoDB Atlas con Mongoose 8 como ODM. |

## 1.2.2 Flujo de una petición

- 1. El usuario interactúa con la interfaz (por ejemplo, un director pulsa «Enviar censo»).

- 2. El cliente envía una petición HTTP con cuerpo JSON a la API REST (`VITE_API_URL`). Tras el login recibe un JWT que guarda en `sessionStorage`.

- 3. Dos guards globales verifican el token (`JwtAuthGuard`, 401 si falta o es inválido) y el rol (`RolesGuard`, 403 si no corresponde). Después, el `ValidationPipe` global (`whitelist`, `forbidNonWhitelisted`, `transform`) valida el cuerpo con las reglas de los DTO; un dato inválido o un campo extra produce 400.

- 4. El controlador delega en el servicio, que aplica las reglas de negocio (por ejemplo, que el censo esté abierto y que las preguntas obligatorias estén respondidas) y consulta o modifica MongoDB Atlas mediante Mongoose.

- 5. El servicio registra la gestión en la colección `gestiones` cuando se envía, devuelve, acepta o corrige un envío.

- 6. El servidor responde con JSON y un código HTTP (200, 201, 400, 401, 404, 409, 500) y el cliente actualiza la interfaz.

## 1.2.3 Estructura del proyecto

```
SICEN/
├── BackEnd/ (NestJS)
│   └── src/ main.ts, app.module.ts
│       auth/ usuarios/ formularios/ censos/ envios-censo/
│       gestiones/ notificaciones/ centros-educativos/
│       ofertas-educativas/ common/
│       (cada módulo: controller, service, module, dto/, schemas/)
├── FrontEnd/ (React + Vite)
│   └── src/ main.jsx, App.jsx, api.js, AuthContext.jsx, TemaContext.jsx,
│       components/ (Layout, RutaProtegida, Mensaje...), pages/ (una por pantalla),
│       styles/app.css, pruebas/
└── docs/
```

## 1.2.4 Diseño de la API REST

La API no usa prefijo global (`/api`): las rutas parten de la raíz. Las actualizaciones de usuarios, formularios, censos, centros y ofertas aceptan **`PUT` y `PATCH`** (ambos con el mismo comportamiento de actualización parcial validada); `PUT /envios-censo/:id/respuestas` reemplaza las respuestas de un envío. Todas las rutas exigen token salvo `POST /auth/login`; la columna de roles se resume en 1.2.5.

| Recurso | Método y ruta | Descripción |
| --- | --- | --- |
| Autenticación | POST /auth/login | Inicio de sesión (200); devuelve JWT y datos del usuario. El cierre de sesión se hace en el cliente eliminando el token. |
| Usuarios | POST, GET /usuarios | Colaboradores, directores; asignación de rol, permisos y ámbito. |
|   | GET, PATCH, DELETE /usuarios/:id | DELETE desactiva el usuario. |
| Formularios | POST, GET /formularios | Construcción de formularios, plantillas, apariencia, instructivo y flujo de aprobación. |
|   | GET, PATCH, DELETE /formularios/:id | Las preguntas se administran dentro del formulario (arreglo embebido). |
|   | POST /formularios/:id/duplicar | Crea un formulario a partir de una plantilla. |
| Censos | POST, GET /censos | Configuración del censo. |
|   | GET, PATCH, DELETE /censos/:id | DELETE solo en estado Borrador. |
|   | PATCH /censos/:id/estado | Abrir, pausar, cerrar o anular. |
|   | GET /censos/:id/avance | Cantidad de envíos por estado. |
|   | GET /censos/:id/informe | Informe de seguimiento: resumen por estado y detalle por centro (el técnico solo ve su ámbito). |
| Envíos censales | POST, GET /envios-censo | Alta del envío de un centro y listado paginado con filtros. |
|   | GET /envios-censo/:id | Detalle con formulario y respuestas. |
|   | PUT /envios-censo/:id/respuestas | Llenado o corrección. |
|   | PATCH /envios-censo/:id/enviar, /devolver, /aceptar | Envío, devolución con motivo y aceptación. |
| Historial | POST /gestiones, GET /gestiones/envio/:envioId | Gestiones realizadas sobre cada envío. |
| Notificaciones | POST /notificaciones | Alertas y avisos. |
|   | GET /notificaciones/destinatario/:id (y /no-leidas) | Consulta por destinatario. |
|   | PATCH /notificaciones/:id/leer, PATCH /notificaciones/destinatario/:id/leer-todas | Marcar como leídas. |
| Centros educativos | POST, GET /centros-educativos, GET /centros-educativos/por-regional | Expediente y consulta por dirección regional. |
|   | GET, PATCH, DELETE /centros-educativos/:id |   |
| Ofertas educativas | POST, GET /ofertas-educativas | Catálogo de ofertas. |
|   | GET, PATCH, DELETE /ofertas-educativas/:id |   |

**Endpoints propuestos en el diseño original y no implementados:** `/asignaciones`, `/comunicados`, `/mensajes-notificador`, `POST /auth/logout`. Los informes se resuelven con `GET /censos/:id/informe` y los mensajes personalizados se guardan en `censos.mensajes`.

## 1.2.5 Seguridad y control de acceso

La API es sin estado (stateless), usa los verbos HTTP de forma semántica e intercambia datos en JSON. La autenticación emite un JWT (expira en 8 h) y las contraseñas se almacenan cifradas con bcrypt (`select: false`, nunca se devuelven). El diseño contempla acceso por rol y por alcance:

| Rol | Alcance de datos y permisos (diseño) |
| --- | --- |
| Jefatura de la DAE (Administrador general) | Acceso total a la configuración: formularios, censos, colaboradores, roles, mensajes del notificador y reportes generales. |
| Técnico de la DAE | Solo los centros educativos asignados (por dirección regional o circuito). Puede revisar, aceptar y devolver formularios, enviar comunicados y generar informes. |
| Director del centro educativo (o encargado) | Solo el expediente de su centro. Puede completar, enviar y corregir formularios de los censos autorizados para su oferta educativa. Máximo 3 directores activos por centro. |

**Implementación:** el login emite un JWT (8 h) con id, correo, rol, centro y ámbito. `JwtAuthGuard` y `RolesGuard` están registrados como guards globales (`APP_GUARD`); las rutas se marcan con `@Public()` y `@Roles(...)`. El usuario que ejecuta una acción se toma **del token**, no del cuerpo de la petición (por ejemplo `creadoPor`, `usuario` en las gestiones), de modo que no puede falsificarse.

| Recurso | Quién puede |
| --- | --- |
| usuarios (todas las rutas) | Jefatura |
| formularios, censos, centros, ofertas: crear, actualizar, eliminar | Jefatura |
| formularios, censos, centros, ofertas: consultar | Cualquier usuario autenticado |
| censos: avance e informe | Jefatura y Técnico |
| envíos: crear, guardar respuestas, enviar | Director (solo de su centro; otro centro responde 403) |
| envíos: aceptar y devolver | Técnico y Jefatura |
| envíos: listar | Director ve su centro; Técnico ve los centros de su ámbito (dirección regional o circuito); Jefatura ve todos |
| notificaciones: crear | Jefatura y Técnico |
| notificaciones: consultar y marcar | Cada usuario las suyas (403 si consulta las de otro, salvo Jefatura) |

El rol **Supervisor** aparece en el análisis original, pero no está definido en el ERS (tres perfiles) ni en el código; queda como decisión pendiente con el cliente.

## 1.2.6 Arquitectura del frontend

| Elemento | Decisión |
| --- | --- |
| Marcado y estilos | Separación clara: `index.html` (documento), hojas CSS (`bootstrap` y `styles/app.css`) y JavaScript en módulos `.jsx`/`.js`. Sin atributos `style` en línea. |
| Bootstrap 5.3 | Rejilla (`container`, `row`, `col-*`), componentes (`navbar`, `card`, `table`, `badge`, `alert`, `form-*`) y utilidades. Se instala por npm (sin CDN). |
| Semántica y accesibilidad | `header`, `nav`, `main`, `section`, `footer`, tablas con `caption` y `scope`, etiquetas `label` asociadas, enlace "Saltar al contenido", `role="alert"/"status"` en mensajes y `aria-*` en errores. |
| Tema | Claro, oscuro o automático (`prefers-color-scheme`) con `data-bs-theme`; `app.css` añade media queries para `prefers-contrast`, `prefers-reduced-motion` y móviles. Colores de acción con contraste ≥ 4.5:1. |
| Comunicación | `src/api.js`: `fetch` con token JWT, conversión de errores de NestJS a texto legible y cierre de sesión ante 401. |
| Estado | `AuthContext` (sesión en `sessionStorage`), `TemaContext`, hook `useCarga` para consultas. |
| Rutas | React Router con `RutaProtegida` por rol (Jefatura, Técnico, Director). |
| Errores y validaciones | Mensajes en pantalla (sin `alert()`), validación previa al envío y botones deshabilitados mientras se procesa (sin envíos duplicados). |

| Rol | Pantallas |
| --- | --- |
| Todos | Inicio de sesión, notificaciones |
| Jefatura | Censos, formularios (lista y creación), colaboradores, centros y ofertas, revisión, informes |
| Técnico | Revisión (lista y detalle con aceptar/devolver), informes |
| Director | Mis censos, llenado y envío del formulario, historial |

## 1.3 Base de datos (MongoDB Atlas)

Se utiliza una base de datos NoSQL orientada a documentos alojada en MongoDB Atlas. Las entidades que se consultan de forma independiente (usuarios, centros, censos, envíos) se relacionan por referencia mediante ObjectId. Los datos que no tienen vida propia se embeben en su documento padre: las preguntas dentro del formulario, las respuestas dentro del envío, las asignaciones formulario–oferta dentro del censo y la dirección dentro del centro. El diseño completo está en `SICEN_Diseno_base_de_datos.md`.

## 1.3.1 Colecciones

| Colección | Campos principales |
| --- | --- |
| usuarios | nombre, correo (único), contrasenna (hash bcrypt), rol (JefaturaDAE, TecnicoDAE, Director), permisos [], ambito {tipo, nombre}, centroEducativo (ref, solo Director), activo |
| ofertas-educativas | nombre, codigo (único), nivel (Preescolar, Primaria, Secundaria, Educacion Especial), descripcion, activa |
| centros-educativos | nombre, codigo (único, 4-5 dígitos), tipo (Publico, Privado), cantidadEstudiantes, direccion {provincia, canton, distrito, senas}, telefonos [1-3], direccionRegional, circuito, ofertasAutorizadas [ref, 1-8] |
| formularios | nombre, descripcion, esPlantilla, apariencia {colorPrimario, logoUrl, enunciado}, instructivo {nombreDocumento, urlArchivo, fechaCarga}, flujoAprobacion [roles], preguntas [ {texto, tipo, obligatoria, opciones} ] (10-100, embebido), creadoPor (ref), fechaCreacion |
| censos | nombre, anio, estado, fechaApertura, fechaCierre, asignaciones [ {formulario, ofertaEducativa} ] (1-10, embebido), mensajes {bienvenida, alerta, aviso}, creadoPor (ref) |
| envios-censo | censo, centroEducativo, formulario (refs), estado, respuestas [ {preguntaId, valor} ] (máx. 100, embebido), motivoDevolucion, fechaEnvio, revisadoPor (ref) |
| gestiones | envioCenso, usuario (refs), accion, estadoResultante, observacion, fecha |
| notificaciones | censo, destinatario (refs), tipo (Alerta, Aviso), mensaje, leida, fecha |

Tipos de pregunta soportados: Texto, Numero, Fecha, SiNo, SeleccionUnica y SeleccionMultiple (el ERS original contemplaba solo selección única, múltiple y descripción).

## 1.3.2 Relaciones

- Centro educativo: tiene varias ofertas educativas autorizadas (N:M resuelto con arreglo de referencias) y hasta 3 directores activos (usuarios con rol Director).

- Formulario y censo: un censo asocia de 1 a 10 pares formulario–oferta educativa; un formulario puede usarse en varios censos y no se puede eliminar si está asignado a uno.

- Envío censal: une un censo, un centro y un formulario; un centro tiene un único envío por formulario en cada censo.

- Gestiones: un envío tiene muchas gestiones (1:N) que forman la trazabilidad auditable.

- Notificaciones: un usuario recibe muchas notificaciones (1:N) asociadas a un censo.

## 1.3.3 Estados

| Entidad | Estados y transiciones |
| --- | --- |
| Censo | Borrador → Abierto ⇄ Pausado → Cerrado; Anulado desde Borrador, Abierto o Pausado. Cerrado y Anulado son finales. Para abrir se requieren fechas de apertura y cierre. El cambio es manual. |
| Envío censal | Pendiente → EnProgreso (al guardar respuestas) → Enviado → Aceptado. Desde Enviado, el técnico puede devolverlo: Enviado → Devuelto → EnProgreso (corrección) → Enviado (reenvío). |

## 1.3.4 Restricciones e índices

- Índice único en usuarios.correo, centros-educativos.codigo y ofertas-educativas.codigo.

- Índice compuesto único (censo, centroEducativo, formulario) en envios-censo, y (censo, estado) para listados.

- Índice en gestiones.envioCenso para consultar el historial de cada envío.

- Índice (destinatario, leida, fecha desc) en notificaciones para listar las alertas pendientes.

- Índice (anio, estado) en censos.

## 1.4 Tecnologías utilizadas

| Categoría | Tecnología | Uso en el proyecto |
| --- | --- | --- |
| Entorno de ejecución | Node.js (20.19+ o 22.12+) | Ejecución del servidor y de las herramientas de compilación. |
| Framework backend | NestJS 10 (sobre Express) | Módulos, controladores, servicios, inyección de dependencias y validación. |
| Lenguaje backend | TypeScript 5 | Tipado de la API y de los esquemas. |
| Base de datos | MongoDB Atlas | Base de datos NoSQL en la nube. |
| ODM | Mongoose 8 | Esquemas, validación de datos y consultas. |
| Frontend | React 19 + Vite | Interfaz de usuario (SPA) y servidor de desarrollo. |
| Presentación | Bootstrap 5.3 + CSS3 | Rejilla responsiva, componentes y estilos propios (`styles/app.css`). |
| Enrutamiento | React Router | Navegación y rutas protegidas por rol. |
| Comunicación | fetch (JavaScript ES6+) | Consumo asíncrono de la API. |
| Seguridad | JWT, Passport, bcrypt, class-validator | Sesiones sin estado, guards por rol, cifrado de contraseñas y validación de entrada. |
| Pruebas | Jest (backend), Vitest + Testing Library (frontend) | Pruebas unitarias y de componentes; ver `plan-de-pruebas.md`. |
| Control de versiones | Git y GitHub | Repositorio y trabajo colaborativo del equipo. |
| Gestión del proyecto | Jira | Historias de usuario, tareas y seguimiento. |
| Diseño | Figma | Wireframes y prototipos de la interfaz. |

## 1.5 Alcance

## 1.5.1 Incluido

- Inicio y cierre de sesión con control de acceso por rol: Jefatura de la DAE, Técnico de la DAE, Director del centro educativo y Supervisor.

- Construcción, actualización y eliminación de formularios censales, desde cero o a partir de plantillas, con tres tipos de pregunta: selección única, selección múltiple y descripción.

- Personalización de la apariencia del formulario, registro de enunciados, adjunto de instructivos y definición del flujo de aprobación.

- Registro de colaboradores de la DAE, asignación de roles y permisos, y seguimiento por dirección regional o circuito.


- Configuración de censos: asociación de formularios a modelos de oferta educativa y definición de fechas de apertura y cierre.

- Apertura, pausa y cierre manual de censos.

- Expediente del centro educativo, con los censos disponibles según su oferta educativa autorizada y el estado del censo del centro.

- Llenado de formularios con datos precargados, consulta de instructivos, envío del censo completo y corrección y reenvío de formularios devueltos.

- Revisión por parte del técnico de la DAE: consulta del estado, aceptación o devolución para subsanación de los formularios de los centros que tiene asignados.

- Consulta de censos aceptados por parte del supervisor, únicamente de los centros bajo su supervisión.

- Notificador interno: alertas, avisos y comunicados, con mensajes personalizables por la Jefatura de la DAE.

- Historial auditable de las gestiones realizadas sobre cada censo y cada envío.

- Visores y reportes generales, informes de seguimiento, cortes de matrícula censal y reportes por módulo.

- Interfaz web responsiva con criterios de usabilidad y accesibilidad.

- 1.5.2 Excluido

- Integración real con la plataforma ministerial u otros sistemas externos (MEP, Registro Civil). Los datos precargados se administran dentro de SICEN.

- Aplicación móvil nativa.

- Envío de notificaciones por correo electrónico o SMS. Las notificaciones se muestran dentro del sistema.

- Tipos de pregunta distintos de selección única, selección múltiple y descripción (por ejemplo, carga de archivos por el centro, escalas o matrices).

- Módulos académicos o administrativos: notas, asistencia, matrícula estudiantil detallada, horarios o pagos.

- Firma digital de los formularios.

- Funcionamiento sin conexión (offline).

- Analítica avanzada, tableros de inteligencia de negocio o modelos predictivos.

- Soporte multilenguaje (solo español).


## 2. Modelado del sistema

## 2.1 Diagrama de casos de uso

El diagrama de casos de uso muestra los cuatro actores de SICEN y los casos de uso que ejecuta cada uno. Se elabora a partir de las tablas de las secciones 2.2 y 2.3.

*Figura 1. Diagrama de casos de uso de SICEN*

## 2.2 Actores

| Actor | Tipo | Descripción |
| --- | --- | --- |
| Jefatura de la DAE | Primario | Construye formularios, registra colaboradores y asigna roles, |
| (Administrador general) |   | configura y abre, pausa o cierra los censos, configura los |
|   |   | mensajes del notificador y accede a los reportes generales. |


| Actor | Tipo | Descripción |
| --- | --- | --- |
| Técnico de la DAE | Primario | Da seguimiento a los centros educativos que le fueron |
| (Colaborador de |   | asignados: revisa, acepta o devuelve formularios, envía |
| seguimiento) |   | comunicados y genera informes. |
| Director del centro educativo | Primario | Completa, envía y corrige los formularios censales de su |
| (o encargado) |   | centro. |
| Supervisor | Primario | Consulta los censos aceptados de los centros bajo su |
|   |   | supervisión y recibe notificaciones sobre el estado del |
|   |   | llenado. |

## 2.3 Casos de uso

| ID | Caso de uso | Actor(es) |
| --- | --- | --- |
| CU-01 | Iniciar sesión | Todos los actores |
| CU-02 Cerrar sesión |   | Todos los actores |
| CU-03 Gestionar formularios censales (crear desde cero o |   | Jefatura de la DAE |
|   | desde plantilla, actualizar, eliminar) |   |
| CU-04 Definir preguntas del formulario (selección única, múltiple |   | Jefatura de la DAE |
|   | y descripción) |   |
| CU-05 Personalizar apariencia, registrar enunciados, adjuntar |   | Jefatura de la DAE |
|   | instructivos y definir flujo de aprobación |   |
| CU-06 Gestionar colaboradores de la DAE, roles y permisos |   | Jefatura de la DAE |
| CU-07 Asignar centros educativos a técnicos por dirección |   | Jefatura de la DAE |
|   | regional o circuito |   |
| CU-08 Configurar censo (asociar formulario a ofertas |   | Jefatura de la DAE |
|   | educativas, fechas de apertura y cierre) |   |
| CU-09 Abrir, pausar o cerrar censo |   | Jefatura de la DAE |
| CU-10 Configurar mensajes personalizados del notificador |   | Jefatura de la DAE |
| CU-11 Consultar visores y reportes generales |   | Jefatura de la DAE |
| CU-12 Consultar centros educativos asignados |   | Técnico de la DAE |
| CU-13 Revisar formularios remitidos y consultar su estado |   | Técnico de la DAE |
| CU-14 Aceptar formulario |   | Técnico de la DAE |
| CU-15 Devolver formulario para subsanación |   | Técnico de la DAE |
| CU-16 Enviar comunicados y alertas a los supervisores |   | Técnico de la DAE |
| CU-17 Generar informes de seguimiento, cortes de matrícula |   | Técnico de la DAE |
|   | censal y reportes por módulo |   |
| CU-18 Consultar historial de gestiones de un censo o envío |   | Técnico de la DAE, Director |
| CU-19 Consultar expediente del centro, censos disponibles y |   | Director |
|   | estado del censo |   |
| CU-20 Completar formulario censal con datos precargados |   | Director |


| ID | Caso de uso | Actor(es) |
| --- | --- | --- |
| CU-21 Consultar instructivos del formulario |   | Director |
| CU-22 Enviar censo completo |   | Director |
| CU-23 Corregir y reenviar formulario devuelto |   | Director |
| CU-24 Consultar censos aceptados de los centros bajo su |   | Supervisor |
|   | supervisión |   |
| CU-25 Recibir notificaciones y alertas sobre el estado del |   | Director, Supervisor |
|   | llenado y solicitudes de subsanación |   |

## 2.4 Relaciones entre casos de uso

- «include»: todos los casos de uso, excepto CU-01 y CU-02, incluyen CU-01, porque toda acción requiere estar autenticado.

- «include»: CU-03 incluye CU-04, porque un formulario no puede guardarse sin al menos una pregunta.

- «include»: CU-22 incluye la validación de que el formulario esté completo antes de enviarse.

- «extend»: CU-05 extiende CU-03, porque la apariencia, los instructivos y el flujo de aprobación son opcionales al construir el formulario.

- «extend»: CU-14 y CU-15 extienden CU-13, porque se ejecutan a partir de la revisión de un formulario remitido.

- «extend»: CU-21 extiende CU-20, porque el director puede consultar el instructivo mientras completa el formulario.

- «extend»: CU-23 extiende CU-20, porque un formulario devuelto se vuelve a abrir para su corrección.

- Notificaciones: CU-15, CU-16, CU-22 y CU-23 generan notificaciones que se consultan en CU-25.

- Historial: CU-14, CU-15, CU-22 y CU-23 registran una entrada en el historial auditable, consultable en CU-18.

## Reglas de negocio asociadas

- CU-20, CU-22 y CU-23 solo pueden ejecutarse si el censo está abierto (CU-09). Un censo pausado o cerrado bloquea el llenado y el envío.

- CU-19 y CU-20 solo muestran los censos asociados a la oferta educativa autorizada del centro.

- CU-12, CU-13, CU-14 y CU-15 se limitan a los centros asignados al técnico en CU-07.

- CU-24 muestra únicamente censos en estado aceptado y de los centros bajo supervisión del usuario.

- CU-15 requiere un comentario que indique qué debe subsanarse.


## Anexo: diferencias entre el análisis original y la implementación

| Tema | Análisis original | Implementación actual |
| --- | --- | --- |
| Framework backend | Express.js | NestJS 10 (sobre Express) |
| Frontend | HTML, CSS y JavaScript puros | React 19 + Vite + Bootstrap 5.3 |
| Prefijo de la API | /api | Sin prefijo |
| Colecciones | regiones, asignaciones, historial, mensajes_notificador, envios_censales | Región y circuito como texto en centros y ámbito de usuario; historial = gestiones; mensajes dentro de censos; envios-censo |
| Rol Supervisor | Incluido (CU-24, CU-25) | No implementado (ni en ERS ni en código) |
| Estados del envío | borrador, enviado, devuelto, aceptado | Pendiente, EnProgreso, Enviado, Devuelto, Aceptado |
| Tipos de pregunta | selección única, múltiple y descripción | Texto, Numero, Fecha, SiNo, SeleccionUnica, SeleccionMultiple |
| Un envío por | (censo, centro) | (censo, centro, formulario); un censo admite varios formularios |
| Autorización por rol | Middleware de roles y alcance | Implementada: guards globales JWT y roles; alcance por centro y ámbito |
| Reportes (RF-19, RF-21) | Endpoints /reportes/* | `GET /censos/:id/avance` y `GET /censos/:id/informe` (con descarga CSV en la interfaz) |
