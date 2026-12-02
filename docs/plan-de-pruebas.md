# Plan de pruebas – SICEN

**Proyecto:** Sistema de Gestión de Censos Escolares (SICEN) · **Curso:** SOFT-11 Proyecto Integrador 1
**Equipo:** Edwin Alberto Chavarría Rojas · Kendall Adolfo Segura Arias · Kai Leiva Chavarria
**Versión:** 2.0 – entrega final (1 de diciembre de 2026)

> Los resultados esperados se derivan del comportamiento definido en el código y de los requerimientos del ERS. Los casos marcados como **automatizados** se ejecutan con `npm test` (Jest en el backend, Vitest en el frontend) y sus resultados están en la sección 8. Los casos que requieren MongoDB Atlas, el navegador o herramientas externas son **manuales**: el equipo debe ejecutarlos y registrar el resultado obtenido y la evidencia en la sección 8.2.

## 1. Objetivo

Verificar que SICEN cumple los requerimientos funcionales del cliente, que la información persiste correctamente en MongoDB Atlas y que la interfaz se comunica con la API sin errores.

## 2. Alcance

| Dentro del alcance | Fuera del alcance |
|---|---|
| API REST (8 módulos) y reglas de negocio | Pruebas de carga masiva (~4000 envíos por censo) más allá de la verificación de paginación |
| Validaciones de datos y códigos HTTP | Integración con sistemas externos del MEP |
| Persistencia en MongoDB Atlas | Envío de correos o SMS |
| Pantallas implementadas del frontend | Pantallas aún no desarrolladas (ver Matriz de trazabilidad) |

## 3. Tipos de prueba y herramientas

| Tipo | Qué se prueba | Herramienta |
|---|---|---|
| Funcional de API | Endpoints, reglas de negocio, códigos HTTP | Postman o Thunder Client (definidas en el ERS) |
| Validación | DTO y esquemas: campos obligatorios, rangos, campos extra | Postman / Thunder Client |
| Integración | Frontend ↔ API ↔ MongoDB Atlas | Navegador + Atlas (Data Explorer) |
| Persistencia | Los datos sobreviven al reinicio del servidor | Postman + Atlas |
| Usabilidad y accesibilidad | Flujo principal en menos de 30 s, teclado, contraste, modo oscuro, responsivo | Navegador (DevTools) |
| Rendimiento básico | Tiempo de respuesta de listados paginados | Postman (tiempo de respuesta) |

## 4. Entorno de prueba

- Node.js 20.19+ o 22.12+; BackEnd en `http://localhost:3000`; FrontEnd en `http://localhost:5173`.
- Base de datos: clúster de MongoDB Atlas **dedicado a pruebas** (no usar datos reales).
- Navegadores: Chrome y Firefox actuales; ancho móvil (≈ 375 px) y escritorio (≥ 1280 px).

## 5. Datos de prueba

Crear en este orden (por la dependencia entre colecciones):

1. Una **oferta educativa** (por ejemplo `PRIM-01`, nivel `Primaria`).
2. Un **centro educativo** (código de 4 o 5 dígitos, con esa oferta autorizada y 1 teléfono).
3. Usuarios: `JefaturaDAE`, `TecnicoDAE` y un `Director` con ese centro (contraseñas de 8+ caracteres).
4. Un **formulario** de 10 preguntas (al menos 2 obligatorias, una de selección única con opciones) creado por la Jefatura.
5. Un **censo** con esa asignación formulario–oferta y fechas de apertura y cierre.

## 6. Criterios de entrada y salida

- **Entrada:** el backend compila y arranca; hay conexión a Atlas; los datos de prueba existen.
- **Salida:** todos los casos de prioridad **Alta** ejecutados y aprobados; los defectos abiertos tienen responsable y se documentan en la sección 9.

## 7. Casos de prueba

Prioridad: **A** alta, **M** media, **B** baja. Estado inicial de todos: *Pendiente*.

### 7.1 Autenticación y usuarios (RF-06, RNF-01)

| ID | RF | Pri. | Pasos | Resultado esperado |
|---|---|---|---|---|
| CP-01 | RNF | A | `POST /auth/login` con correo y contraseña válidos | 201, incluye `access_token` y datos del usuario; **no** incluye la contraseña |
| CP-02 | RNF | A | Login con contraseña incorrecta | 401 "Correo o contraseña incorrectos." |
| CP-03 | RNF | M | Login con un correo con formato inválido | 400 "El correo electrónico no es válido." |
| CP-04 | RNF | M | Login con usuario desactivado y contraseña correcta | 401 "El usuario se encuentra desactivado." |
| CP-05 | RF-06 | A | `POST /usuarios` Jefatura con datos válidos | 201; en Atlas la contraseña está guardada como hash bcrypt |
| CP-06 | RF-06 | A | `POST /usuarios` con contraseña de 5 caracteres | 400 "al menos 8 caracteres" |
| CP-07 | RF-06 | M | `POST /usuarios` con un correo ya registrado | 409 |
| CP-08 | RF-06 | M | `POST /usuarios` con rol `Director` sin `centroEducativo` | 400 "El Director debe tener un centro educativo." |
| CP-09 | RF-06 | M | Registrar un 4.º Director activo en el mismo centro | 400 "máximo 3 directores" |
| CP-10 | RF-06 | M | `POST /usuarios` con un campo no declarado | 400 (campo no permitido) |
| CP-11 | RF-06 | A | `DELETE /usuarios/:id` y luego `GET /usuarios/:id` | El usuario sigue existiendo con `activo: false` |
| CP-12 | RF-06 | B | `GET /usuarios/abc` | 400 (identificador inválido) |

### 7.2 Datos maestros

| ID | RF | Pri. | Pasos | Resultado esperado |
|---|---|---|---|---|
| CP-13 | Soporte | A | Crear centro con código `123` (3 dígitos) | 400 |
| CP-14 | Soporte | M | Crear centro con código ya existente | 409 |
| CP-15 | Soporte | M | Crear centro sin teléfonos | 400 (de 1 a 3 teléfonos) |
| CP-16 | Soporte | M | `GET /centros-educativos?pagina=1&limite=5` | 200 con `limite` aplicado |
| CP-17 | Soporte | M | Crear oferta con código duplicado | 409 |

### 7.3 Formularios (RF-01 a RF-05)

| ID | RF | Pri. | Pasos | Resultado esperado |
|---|---|---|---|---|
| CP-18 | RF-01 | A | `POST /formularios` con 10 preguntas válidas | 201 |
| CP-19 | RF-02 | A | `POST /formularios` con 9 preguntas | 400 "al menos 10 preguntas" |
| CP-20 | RF-02 | M | Pregunta de selección única sin opciones | 400 |
| CP-21 | RF-01 | A | `GET /formularios` y `GET /formularios/:id` | 200 con el formulario y sus preguntas |
| CP-22 | RF-01 | M | `POST /formularios/:id/duplicar` sobre una plantilla | 201; formulario nuevo, no plantilla |
| CP-23 | RF-03 | M | `PATCH /formularios/:id` con `apariencia` | 200; el cambio persiste |
| CP-24 | RF-04 | B | `PATCH /formularios/:id` con `instructivo` | 200 |
| CP-25 | RF-05 | B | `PATCH /formularios/:id` con `flujoAprobacion` | 200 |
| CP-26 | RF-01 | A | `DELETE` de un formulario asignado a un censo | 409 |
| CP-27 | RF-01 | M | `DELETE` de un formulario sin asignar | 200 y deja de aparecer en el listado |

### 7.4 Censos (RF-07, RF-08)

| ID | RF | Pri. | Pasos | Resultado esperado |
|---|---|---|---|---|
| CP-28 | RF-07 | A | `POST /censos` con 1 asignación válida | 201, estado `Borrador` |
| CP-29 | RF-07 | M | `POST /censos` sin asignaciones | 400 "al menos una asignación" |
| CP-30 | RF-07 | M | Fecha de cierre anterior a la de apertura | 400 |
| CP-31 | RF-08 | A | `PATCH /censos/:id/estado` a `Abierto` con fechas definidas | 200 |
| CP-32 | RF-08 | M | Abrir un censo sin fechas | 400 "debe definir las fechas" |
| CP-33 | RF-08 | A | `Abierto → Pausado → Abierto → Cerrado` | 200 en cada paso |
| CP-34 | RF-08 | M | `Borrador → Cerrado` | 400 "No se puede pasar de…" |
| CP-35 | RF-08 | M | Modificar un censo `Cerrado` | 400 |
| CP-36 | RF-07 | M | `DELETE` de un censo `Abierto` | 409 (usar `Anulado`) |
| CP-37 | RF-21 | M | `GET /censos/:id/avance` | 200 con cantidad de envíos por estado |

### 7.5 Envíos y revisión (RF-10 a RF-18)

| ID | RF | Pri. | Pasos | Resultado esperado |
|---|---|---|---|---|
| CP-38 | RF-11 | A | `POST /envios-censo` con censo `Abierto`, centro con oferta autorizada | 201, estado `Pendiente` |
| CP-39 | RF-10 | A | Crear envío con el censo `Pausado` o `Borrador` | 400 "El censo no está abierto." |
| CP-40 | RF-10 | A | Crear envío para un formulario no asignado al censo | 400 |
| CP-41 | RF-10 | A | Crear envío para un centro **sin** la oferta autorizada | 400 |
| CP-42 | RF-11 | M | Crear dos veces el mismo envío (censo + centro + formulario) | 409 |
| CP-43 | RF-11 | A | `PUT /envios-censo/:id/respuestas` con respuestas válidas | 200, estado `EnProgreso` |
| CP-44 | RF-11 | M | Respuesta con un `preguntaId` de otro formulario | 400 |
| CP-45 | RF-12 | A | `PATCH …/enviar` sin responder las obligatorias | 400 "Faltan N pregunta(s) obligatoria(s)" |
| CP-46 | RF-12 | A | `PATCH …/enviar` con todo respondido | 200, estado `Enviado`; gestión `Envio` creada |
| CP-47 | RF-12 | M | Enviar un envío en `Pendiente` | 400 "Solo se puede enviar… En progreso" |
| CP-48 | RF-16 | A | `PATCH …/devolver` con motivo | 200, estado `Devuelto`; gestión `Devolucion` |
| CP-49 | RF-16 | M | `PATCH …/devolver` sin motivo | 400 |
| CP-50 | RF-17 | A | Corregir (`PUT respuestas`) y reenviar un envío `Devuelto` | `EnProgreso` → `Enviado`; gestiones `Correccion` y `Reenvio` |
| CP-51 | RF-15 | A | `PATCH …/aceptar` sobre un envío `Enviado` | 200, estado `Aceptado`; gestión `Aceptacion` |
| CP-52 | RF-15 | M | Modificar respuestas de un envío `Aceptado` | 400 |
| CP-53 | RF-13 | M | `GET /envios-censo?censo=<id>&estado=Enviado&limite=10` | 200 paginado, sin el arreglo `respuestas` |
| CP-54 | RF-18/20 | A | `GET /gestiones/envio/:id` tras el flujo completo | Lista cronológica con usuario, acción, estado resultante y fecha |

### 7.6 Notificaciones (RF-09)

| ID | RF | Pri. | Pasos | Resultado esperado |
|---|---|---|---|---|
| CP-55 | RF-09 | M | `POST /notificaciones` (tipo `Alerta`) | 201, `leida: false` |
| CP-56 | RF-09 | M | `GET /notificaciones/destinatario/:id/no-leidas` | Contador/lista con las no leídas |
| CP-57 | RF-09 | M | `PATCH /notificaciones/:id/leer` y `PATCH …/leer-todas` | 200; ya no aparecen como no leídas |
| CP-58 | RF-09 | B | Tipo de notificación inválido | 400 |

### 7.7 Frontend e integración

| ID | Req. | Pri. | Pasos | Resultado esperado |
|---|---|---|---|---|
| CP-59 | RNF | A | Iniciar sesión con credenciales válidas desde la interfaz | Sesión guardada y acceso a la pantalla del rol, **sin `alert()`** |
| CP-60 | RNF | A | Iniciar sesión con credenciales erróneas | Mensaje de error visible en la página; sin recargar |
| CP-61 | RNF | M | Pulsar dos veces "Iniciar sesión" rápidamente | Un solo envío (botón deshabilitado mientras carga) |
| CP-62 | RNF | M | Detener el backend e intentar ingresar | Mensaje de error de conexión legible |
| CP-63 | Éxito | A | Cronometrar el flujo principal completo | Menos de 30 s y sin errores |
| CP-64 | UI | M | Probar en 375 px y en 1280 px | Sin desplazamiento horizontal; elementos legibles |
| CP-65 | UI | M | Activar modo oscuro del sistema | Colores adaptados y contraste ≥ 4.5:1 (WCAG AA) |
| CP-66 | UI | M | Navegar solo con teclado (Tab, Enter) | Todos los controles accesibles con foco visible |
| CP-67 | Integración | A | Crear un dato desde la interfaz y revisarlo en Atlas | El documento existe en la colección correcta |

### 7.8 Persistencia, seguridad y rendimiento

| ID | Req. | Pri. | Pasos | Resultado esperado |
|---|---|---|---|---|
| CP-68 | Persistencia | A | Crear datos, reiniciar el backend, consultarlos | Los datos siguen disponibles |
| CP-69 | Seguridad | A | Llamar `GET /usuarios` **sin** token | 401 "Debe iniciar sesión…" |
| CP-70 | Seguridad | M | Revisar que ninguna respuesta incluya `contrasenna` | Nunca aparece el campo |
| CP-71 | Rendimiento | B | Listar envíos con `limite=50` y 100+ registros | Respuesta en menos de 2 s |

### 7.9 Roles, alcance y funciones agregadas en la entrega final

| ID | Req. | Pri. | Pasos | Resultado esperado |
|---|---|---|---|---|
| CP-72 | Seguridad | A | Con un token de Director, llamar `GET /usuarios` | 403 "Su rol no tiene permiso…" |
| CP-73 | Seguridad | A | Director intenta guardar respuestas o enviar un envío de **otro** centro | 403 |
| CP-74 | RF-09 | A | Un técnico devuelve un envío con motivo | Se crea una notificación `Alerta` para cada Director activo del centro |
| CP-75 | RF-09 | M | Un técnico acepta un envío | Notificación `Aviso` a los directores del centro; si falla la notificación, la aceptación igual se completa |
| CP-76 | RF-19 | A | `GET /censos/:id/informe` | Total, resumen por estado y detalle por centro |
| CP-77 | RF-19 | M | Informe con token de Técnico con ámbito "Heredia" | Solo aparecen centros de esa dirección regional |
| CP-78 | RF-19 | M | Pulsar "Descargar CSV" en Informes | Se descarga un CSV con una fila por envío |
| CP-79 | RF-14 | A | Técnico lista `GET /envios-censo?estado=Enviado` | Solo envíos de centros de su ámbito |
| CP-80 | Seguridad | M | Director lista `GET /envios-censo` indicando `centroEducativo` de otro centro | Se ignora el parámetro: solo ve su centro |
| CP-81 | Seguridad | M | Crear formulario enviando `creadoPor` de otro usuario en el cuerpo | El formulario queda a nombre del usuario del token |
| CP-82 | Rúbrica | M | Actualizar un censo con `PUT /censos/:id` y con `PATCH /censos/:id` | Ambos responden 200 con el mismo efecto |
| CP-83 | RF-10 | A | Director abre "Mis censos" | Solo ve censos abiertos con formularios de ofertas que su centro tiene autorizadas |
| CP-84 | RF-02 | M | Crear un formulario desde la interfaz con 10 preguntas y una de selección sin opciones | Mensaje de validación en pantalla y no se envía |
| CP-85 | Seed | M | `npm run seed` dos veces seguidas | Primera vez crea los datos de demostración; la segunda no duplica |

## 8. Ejecución y registro de resultados

### 8.1 Pruebas automatizadas (ciclo 1 – 1 de diciembre de 2026)

| Suite | Herramienta | Pruebas | Resultado |
|---|---|---|---|
| Backend (`cd BackEnd && npm test`) | Jest + `@nestjs/testing` | 36 | **36 aprobadas, 0 fallidas** |
| Frontend (`cd FrontEnd && npm test`) | Vitest + Testing Library | 11 | **11 aprobadas, 0 fallidas** |
| Frontend (`npm run lint`, `npm run build`) | ESLint, Vite | – | Sin errores ni advertencias |
| Backend (`npm run build`) | Nest CLI | – | Compila sin errores |

Cobertura de los casos del plan por las pruebas automatizadas (las pruebas del backend usan modelos simulados; no tocan Atlas):

| Casos | Prueba automatizada | Estado |
|---|---|---|
| CP-01, 02, 04, 70 | `auth.service.spec.ts` (login válido, contraseña incorrecta, correo inexistente, usuario desactivado; el hash nunca se devuelve) | Aprobado |
| CP-31, 32, 33, 34, 35 (transiciones) | `censos.service.spec.ts` (abrir con y sin fechas, pausar/reabrir, transiciones inválidas, 404, id inválido) | Aprobado |
| CP-43, 44, 45, 46, 47, 48, 50, 51, 52 | `envios-censo.service.spec.ts` (ciclo de vida completo, gestiones `Envio`, `Devolucion`, `Correccion`, `Reenvio`, `Aceptacion`; censo pausado) | Aprobado |
| CP-72, 73 | `roles.guard.spec.ts`, `envios-censo.service.spec.ts` (Director de otro centro → 403) | Aprobado |
| CP-69 (401), 72 (403), acceso permitido | `seguridad-http.spec.ts` (servidor HTTP real con `JwtAuthGuard` y `RolesGuard`: sin token 401, token inválido 401, rol incorrecto 403, rol correcto 200, ruta pública 200) | Aprobado |
| CP-74, 75 | `envios-censo.service.spec.ts` (notificaciones al devolver y aceptar; tolerancia a fallos) | Aprobado |
| CP-76, 77 | `censos.service.spec.ts` (informe y alcance del técnico) | Aprobado |
| CP-59, 60, 61, 62 | `Login.test.jsx` (ingreso válido, error en pantalla sin `alert()`, doble clic, sin conexión) | Aprobado |
| Validación del cliente (CP-03 en la interfaz) | `Login.test.jsx` (correo vacío o inválido sin llamar a la API) | Aprobado |
| Cliente HTTP | `api.test.js` (token en la cabecera, mensajes de validación, ApiError, 401 → sesión expirada) | Aprobado |

### 8.2 Casos manuales (requieren Atlas, navegador o Postman)

Los casos no mencionados en 8.1 (por ejemplo CP-05 a CP-11, 13 a 28, 36 a 42, 49, 53 a 58, 63 a 68, 71, 74 a 85) deben ejecutarse con los datos de la sección 5 (`npm run seed` los crea) y registrarse aquí:

| Ciclo | Fecha | Ejecutó | Casos ejecutados | Aprobados | Fallidos | Evidencia |
|---|---|---|---|---|---|---|
| 1 | [completar] | [completar] | [completar] | [completar] | [completar] | `docs/evidencias/` |

Para cada caso: **Resultado obtenido** (código HTTP o comportamiento observado) · **Estado** (Aprobado / Fallido / Bloqueado) · **Evidencia** (captura).

## 9. Registro de defectos

| ID | Caso | Descripción | Severidad | Estado | Corrección |
|---|---|---|---|---|---|
| D-01 | CP-69, 72 | Los endpoints no validaban el JWT ni el rol | Alta | **Corregido** | `JwtAuthGuard` y `RolesGuard` globales; prueba `seguridad-http.spec.ts` |
| D-02 | CP-59 | `Login.jsx` usaba `alert()` y escribía datos en consola | Media | **Corregido** | Mensajes en pantalla; prueba `Login.test.jsx` |
| D-03 | Matriz | El rol Supervisor del análisis original no existe en el código | Baja | Pendiente de decisión con el cliente | — |
| D-04 | – | `POST /auth/login` respondía 201 | Baja | **Corregido** | `@HttpCode(200)` |
| D-05 | CP-73, 80 | Un Director podía operar envíos de otro centro y el usuario de las acciones venía del cuerpo de la petición | Alta | **Corregido** | Alcance por rol y usuario tomado del token |
| D-06 | CP-79 | El técnico veía los envíos de todos los centros | Media | **Corregido** | Filtro por dirección regional o circuito |
| D-07 | – | El `.env` con credenciales reales estaba en el ZIP revisado | Alta | **Acción del equipo** | Rotar la contraseña de Atlas y verificar el historial de GitHub; el repositorio entregado excluye `.env` |

Cada defecto corregido enlaza el commit (`[fixed] …`) y se repite el caso para confirmar que no introdujo nuevos errores.

## 10. Trazabilidad

| Requerimiento | Casos |
|---|---|
| RF-01 | CP-18, 21, 22, 26, 27 |
| RF-02 | CP-19, 20 |
| RF-03 / RF-04 / RF-05 | CP-23 / CP-24 / CP-25 |
| RF-06 | CP-05 a CP-12 |
| RF-07 / RF-08 | CP-28 a CP-36 |
| RF-09 | CP-55 a CP-58, CP-74, CP-75 |
| RF-10 a RF-13 | CP-38 a CP-47, CP-53, CP-83 |
| RF-15 / RF-16 / RF-17 | CP-51, 52 / CP-48, 49 / CP-50 |
| RF-18 / RF-20 | CP-54 |
| RF-21 | CP-37 |
| RF-14 | CP-79 |
| RF-19 | CP-76, 77, 78 |
| RNF (seguridad, validación) | CP-01 a CP-04, CP-59 a CP-62, CP-69, CP-70, CP-72, CP-73, CP-80, CP-81 |
| Rúbrica (PUT/PATCH, interfaz) | CP-82 a CP-85 |
