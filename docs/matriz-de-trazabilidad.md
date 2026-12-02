# Matriz de trazabilidad – SICEN (entrega final)

Relaciona cada requerimiento funcional (RF) con su historia de usuario (HU), caso de uso (CU), el **endpoint implementado**, la **pantalla del frontend**, la colección de MongoDB y los **casos de prueba** (`plan-de-pruebas.md`).

**Estado:** ✅ completo · 🟡 parcial (se indica qué falta).

| RF | HU | CU | Endpoints (backend) | Pantalla (frontend) | Colección | Pruebas | Estado |
|---|---|---|---|---|---|---|---|
| **RF-01** Gestión de formularios | HU-01 | CU-03 | `POST/GET /formularios`, `GET/PUT/PATCH/DELETE /formularios/:id`, `POST /formularios/:id/duplicar` | Formularios, Nuevo formulario | formularios | CP-18, 21, 22, 26, 27 | ✅ La edición de un formulario existente se hace por API (PUT/PATCH) |
| **RF-02** Configuración de preguntas | HU-01 | CU-04 | Dentro de `POST /formularios` y `PUT/PATCH /formularios/:id` (10–100 preguntas; 6 tipos) | Nuevo formulario (constructor de preguntas) | formularios.preguntas[] | CP-19, 20, 84 | ✅ |
| **RF-03** Personalización | HU-01 | CU-05 | `PUT/PATCH /formularios/:id` (`apariencia`) | — | formularios.apariencia | CP-23 | 🟡 Solo API, sin pantalla |
| **RF-04** Instructivos | HU-01 | CU-05, CU-21 | `PUT/PATCH /formularios/:id` (`instructivo`) | — | formularios.instructivo | CP-24 | 🟡 Un instructivo (nombre y URL), sin carga de archivos ni pantalla |
| **RF-05** Flujo de aprobación | HU-01 | CU-05 | `PUT/PATCH /formularios/:id` (`flujoAprobacion`) | — | formularios.flujoAprobacion | CP-25 | 🟡 Solo almacena los roles por paso |
| **RF-06** Colaboradores | HU-03 | CU-06, CU-07 | `POST/GET /usuarios`, `GET/PUT/PATCH/DELETE /usuarios/:id` | Colaboradores | usuarios | CP-05 a 12 | ✅ La interfaz crea, lista y desactiva |
| **RF-07** Configuración de censos | HU-02 | CU-08 | `POST/GET /censos`, `GET/PUT/PATCH/DELETE /censos/:id` | Censos | censos | CP-28 a 30, 36 | ✅ |
| **RF-08** Control del estado | HU-02 | CU-09 | `PUT/PATCH /censos/:id/estado`, `GET /censos/:id/avance` | Censos (botones de estado y avance) | censos | CP-31 a 35, 37 | ✅ Cambio manual (sin apertura automática por fecha) |
| **RF-09** Notificaciones | HU-07 | CU-10, CU-16, CU-25 | `POST /notificaciones`, `GET /notificaciones/destinatario/:id` (+ `/no-leidas`), `PATCH …/leer`, `PATCH …/leer-todas`; automáticas al aceptar/devolver | Notificaciones (con contador en el menú) | notificaciones, censos.mensajes | CP-55 a 58, 74, 75 | 🟡 Automáticas solo al aceptar/devolver; los mensajes personalizados del censo no tienen pantalla |
| **RF-10** Consulta de censos | HU-04 | CU-19 | `GET /censos?estado=Abierto`, `GET /censos/:id`, `GET /centros-educativos/:id` | Mis censos | censos, centros | CP-83 | ✅ Filtra por las ofertas autorizadas del centro |
| **RF-11** Llenado de formularios | HU-04 | CU-20 | `POST /envios-censo`, `PUT /envios-censo/:id/respuestas` | Llenado del formulario | envios-censo.respuestas[] | CP-38 a 44 | ✅ Sin datos precargados |
| **RF-12** Envío de formularios | HU-04 | CU-22 | `PATCH /envios-censo/:id/enviar` | Llenado del formulario | envios-censo | CP-45 a 47 | ✅ |
| **RF-13** Seguimiento del estado | HU-04 | CU-19 | `GET /envios-censo` (el Director ve su centro) | Mis censos (historial de envíos) | envios-censo | CP-53, 80 | ✅ |
| **RF-14** Revisión de formularios | HU-05 | CU-12, CU-13 | `GET /envios-censo`, `GET /envios-censo/:id` (el Técnico ve su ámbito) | Revisión, detalle de revisión | envios-censo | CP-79 | ✅ |
| **RF-15** Aceptación | HU-05 | CU-14 | `PATCH /envios-censo/:id/aceptar` | Detalle de revisión | envios-censo, gestiones | CP-51, 52 | ✅ |
| **RF-16** Devolución | HU-05 | CU-15 | `PATCH /envios-censo/:id/devolver` (motivo obligatorio) | Detalle de revisión | envios-censo, gestiones | CP-48, 49 | ✅ |
| **RF-17** Corrección y reenvío | HU-06 | CU-23 | `PUT …/respuestas` (acción *Correccion*), `PATCH …/enviar` (acción *Reenvio*) | Llenado del formulario | envios-censo, gestiones | CP-50 | ✅ |
| **RF-18** Historial de gestiones | HU-06 | CU-18 | Automático en cada acción; `POST /gestiones` | Historial (en llenado y revisión) | gestiones | CP-54 | ✅ |
| **RF-19** Informes de seguimiento | HU-07 | CU-17 | `GET /censos/:id/informe` | Informes (con descarga CSV) | envios-censo | CP-76 a 78 | ✅ |
| **RF-20** Consulta del historial | HU-06 | CU-18 | `GET /gestiones/envio/:envioId` | Historial | gestiones | CP-54 | 🟡 Cualquier usuario autenticado puede consultarlo; no se restringe por ámbito |
| **RF-21** Visores y reportes generales | HU-07 | CU-11, CU-24 | `GET /censos/:id/avance`, `GET /censos/:id/informe` | Censos (avance), Informes | envios-censo | CP-37, 76 | 🟡 Sin tablero gráfico general |
| **RNF-01** Seguridad | – | CU-01, CU-02 | `POST /auth/login`; guards globales de token y rol | Inicio de sesión, rutas protegidas por rol | usuarios | CP-01 a 04, 59 a 62, 69, 70, 72, 73 | ✅ |

**Resumen:** 15 de 21 RF completos y 6 parciales, sin ninguno pendiente.

## Datos maestros (soporte)

| Recurso | Endpoints | Pantalla | Colección |
|---|---|---|---|
| Centros educativos | `POST/GET /centros-educativos`, `GET /centros-educativos/por-regional`, `GET/PUT/PATCH/DELETE /centros-educativos/:id` | Centros y ofertas | centros-educativos |
| Ofertas educativas | `POST/GET /ofertas-educativas`, `GET/PUT/PATCH/DELETE /ofertas-educativas/:id` | Centros y ofertas | ofertas-educativas |

## Pendientes y decisiones abiertas

- **Rol Supervisor (CU-24, CU-25):** descrito en el análisis original, pero ni el ERS (3 perfiles) ni el código lo incluyen. Decidir con el cliente.
- **CU-16 (comunicados):** sin pantalla propia; los avisos se envían como notificaciones.
- **Edición** de formularios, censos, usuarios, centros y ofertas desde la interfaz: la API la permite (`PUT`/`PATCH`), pero las pantallas ofrecen crear, listar y eliminar o desactivar.
- **Datos precargados (RF-11)** y **apertura/cierre automático** por fecha: no implementados.
