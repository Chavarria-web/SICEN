# Registro de errores y correcciones – SICEN

Errores detectados durante el desarrollo y la revisión de las bitácoras, su causa, la corrección y cómo se verificó. **El equipo debe agregar aquí los errores reportados en las Bitácoras 1 a 3 que no figuren abajo** (con el commit `[fixed]` correspondiente).

| ID | Detectado en | Error | Causa | Corrección | Verificación | Estado |
|---|---|---|---|---|---|---|
| E-01 | Bitácora 1 | Dificultad para mantener la trazabilidad entre requerimientos, historias, tareas y código | Documentos separados sin vínculo | Matriz de trazabilidad unificada con endpoint, pantalla, colección y casos de prueba | `matriz-de-trazabilidad.md` | Corregido |
| E-02 | Conexión a Atlas | `querySrv ECONNREFUSED` al resolver el clúster en algunas redes | El DNS de la red no resolvía registros SRV | `main.ts` fuerza los DNS 1.1.1.1 y 8.8.8.8; documentado en el README | Conexión exitosa | Corregido |
| E-03 | Bitácora 4 | Documentación desactualizada: decía Express, HTML plano y rutas inexistentes | Cambios de tecnología sin actualizar los documentos | Se reescribieron SDS, ERS, base de datos y matriz a partir del código | Revisión cruzada contra los controladores | Corregido |
| E-04 | Bitácora 4 | Sin README en la raíz y `.env.example` inexistente | No se había consolidado | README completo y `.env.example` en BackEnd y FrontEnd | Instalación siguiendo el README | Corregido |
| E-05 | Revisión final | Los endpoints no validaban token ni rol | Solo existía el login | `JwtAuthGuard` y `RolesGuard` globales con `@Public()` y `@Roles()` | `seguridad-http.spec.ts` (401/403/200) | Corregido |
| E-06 | Revisión final | El usuario de cada acción (`creadoPor`, `usuario`) venía del cuerpo y podía falsificarse | Confianza en datos del cliente | Se toma del token; los DTO lo aceptan como opcional | `envios-censo.service.spec.ts` | Corregido |
| E-07 | Revisión final | Un Director podía consultar u operar envíos de otro centro; el Técnico veía todos | Sin alcance por rol | Alcance por centro (Director) y por dirección regional/circuito (Técnico) | `envios-censo.service.spec.ts`, `censos.service.spec.ts` | Corregido |
| E-08 | Revisión final | El login usaba `alert()` y escribía datos en la consola | Código de prueba sin retirar | Mensajes en pantalla, sin `console.log` | `Login.test.jsx` | Corregido |
| E-09 | Revisión final | `index.html` con `lang="en"` y título "frontend" | Plantilla de Vite | `lang="es"`, título y descripción de SICEN | Inspección | Corregido |
| E-10 | Revisión final | `POST /auth/login` respondía 201 | Valor por defecto de NestJS | `@HttpCode(200)` | Revisión del controlador | Corregido |
| E-11 | Revisión final | Las actualizaciones solo usaban PATCH; la rúbrica pide GET, POST, PUT y DELETE | – | Se agregó PUT a cada actualización (PATCH se mantiene) | Caso CP-82 | Corregido |
| E-12 | Revisión final | Sin Bootstrap ni pantallas más allá del login | Frontend incompleto | Interfaz completa con Bootstrap 5.3 para los tres roles | `npm run build`, `npm run lint`, `Login.test.jsx` | Corregido |
| E-13 | Revisión final | No existía plan de pruebas ni pruebas automatizadas | – | `plan-de-pruebas.md` y 47 pruebas automatizadas (36 backend, 11 frontend) | `npm test` en ambas carpetas | Corregido |
| E-14 | Revisión final | `.env` no estaba ignorado en el FrontEnd | `.gitignore` de la plantilla | `.env` agregado y `.gitignore` raíz | Inspección | Corregido |
| E-15 | Revisión final | El `.env` del proyecto contenía credenciales reales de Atlas | El archivo estaba en la copia entregada | El repositorio entregado no lo incluye; **rotar la contraseña del usuario de Atlas** y revisar el historial de Git | – | **Acción del equipo** |
