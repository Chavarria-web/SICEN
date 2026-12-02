# Revisión de cumplimiento – Entrega final SICEN

Estado del proyecto contra la consigna de la Entrega final (SOFT-11, 45 %). Fecha: 1 de diciembre de 2026.

**Leyenda:** ✅ cumple y verificado con pruebas o compilación · 🟢 cumple por diseño, falta que el equipo lo compruebe en vivo · ⚠️ depende del equipo (no se puede resolver desde el código)

## Commits

La consigna pide **mínimo 20 commits descriptivos por integrante** (60 en total para 3 integrantes). Cada cambio posterior al **jueves 03/12/2026, 13:00** resta 10 puntos, y si el código de GitHub no coincide con el de la exposición, la nota de ese entregable es 0.

```bash
git shortlog -sn --no-merges --all                       # commits por autor
git log --all --no-merges --format='%an <%ae>' | sort | uniq -c | sort -rn   # detecta identidades duplicadas
git log --all --after="2026-12-03 13:00 -0600" --format='%h %an %ad %s'      # cambios fuera de plazo
```

Los commits deben hacerlos los propios integrantes con su identidad de Git; no se pueden generar desde la documentación.

## Resultados de las verificaciones automáticas

| Verificación | Resultado |
|---|---|
| Backend: `npm run build` | Sin errores |
| Backend: `npm test` | 36 pruebas aprobadas |
| Frontend: `npm run lint` | Sin errores ni advertencias |
| Frontend: `npm test` | 11 pruebas aprobadas |
| Frontend: `npm run build` | Sin errores |

## Subcriterios de la rúbrica (40 puntos)

| Criterio | Subcriterio | Pts | Estado | Evidencia o acción pendiente |
|---|---|---|---|---|
| Objetivos y requerimientos | Decisiones validadas y aprobadas por el cliente | 2 | ⚠️ | Completar la sección 5.3 del ERS con fechas y evidencia |
| | Alcance implementado corresponde a los requerimientos | 2 | ✅ | 15 de 21 RF completos y 6 parciales; ver la matriz |
| Criterios de éxito | Flujo principal en menos de 30 s sin errores | 1 | 🟢 | Recorrido de demostración del README; cronometrarlo (CP-63) |
| | Diseño visual coherente | 1 | ✅ | Bootstrap + `app.css` en todas las pantallas |
| | Satisface las funcionalidades solicitadas | 2 | ✅ | Tres roles con su flujo completo |
| Arquitectura | Separación HTML, CSS y JavaScript | 2 | ✅ | `index.html`, CSS en archivos y JS en módulos; sin `style` en línea |
| | Repositorio con frontend y backend | 2 | ✅ | `BackEnd/`, `FrontEnd/`, `docs/` |
| Interfaz de usuario | Etiquetas semánticas | 1 | ✅ | `header`, `nav`, `main`, `section`, `footer` |
| | Responsivo con clases de Bootstrap | 1 | ✅ | Rejilla `container/row/col-*`, `navbar-expand-md`, tablas con `overflow` |
| | Imágenes con `alt` | 1 | ✅ | La interfaz no usa imágenes; si agrega alguna, incluya `alt` |
| | Modo claro/oscuro o alto contraste (WCAG AA, media queries) | 1 | 🟢 | `prefers-color-scheme`, `prefers-contrast`, `data-bs-theme`; **medir el contraste con una herramienta** (CP-65) |
| Lógica del cliente | Datos dinámicos sin recargar | 1 | ✅ | SPA con `fetch` |
| | Errores y validaciones sin `alert()` y sin envíos duplicados | 1 | ✅ | `Login.test.jsx`; búsqueda en el código: ningún `alert()` |
| | Funcionalidades del frontend funcionan | 1 | 🟢 | Probar el recorrido completo con Atlas |
| | Comunicación con el backend | 1 | ✅ | `api.test.js` y `api.js`; confirmar en vivo |
| Lógica de negocio | Schemas con Mongoose y validaciones | 1 | ✅ | 8 esquemas |
| | Métodos GET, POST, PUT y DELETE con validaciones | 1 | ✅ | PUT agregado a las actualizaciones; PATCH se mantiene |
| | Información en Atlas sin inconsistencias | 1 | 🟢 | Índices únicos y reglas; ejecutar casos manuales |
| | Códigos HTTP apropiados | 1 | ✅ | 400, 401, 403, 404, 409; `seguridad-http.spec.ts` |
| Integración de bibliotecas | Bootstrap según su filosofía, sin estilos en línea | 1 | ✅ | Clases de Bootstrap; ajustes en `app.css` |
| | CRUD conectado exclusivamente con Atlas | 2 | 🟢 | Solo Mongoose/Atlas; verificar en vivo |
| | Dependencias configuradas y documentadas | 1 | ✅ | `package.json`, README |
| Pruebas | Persistencia en Atlas | 1 | ⚠️ | Demostrar (CP-68) |
| | Comportamiento observado vs esperado | 3 | ⚠️ | 47 pruebas automatizadas aprobadas; **ejecutar los casos manuales** y completar la tabla 8.2 |
| Corrección de errores | Errores de las bitácoras corregidos | 4 | ⚠️ | `registro-de-errores.md`; agregar los de las Bitácoras 1 a 3 con sus commits |
| Configuración | Instrucciones, dependencias, comandos y descripción | 1 | ✅ | README |
| | Convenciones de la Bitácora 1 y `.md` actualizados | 1 | ✅ | Archivos en minúsculas con guiones; verificar el prefijo de los commits |
| | Ejecutable siguiendo solo la documentación | 1 | 🟢 | Probar el README en una máquina limpia |
| | Variables de entorno documentadas | 1 | ✅ | `.env.example` y tabla en el README |

## Lo que solo puede hacer el equipo

1. **Commits:** 20 por integrante, descriptivos, antes del plazo.
2. **Contraseña de Atlas:** rotarla (el `.env` de la copia revisada tenía credenciales reales) y confirmar que `.env` nunca estuvo en el historial.
3. **Casos manuales del plan de pruebas** con capturas.
4. **Validaciones con el cliente** (sección 5.3 del ERS).
5. **Errores de las Bitácoras 1 a 3** en el registro de errores.
6. **Nombre de la rama** en `docs/entrega-final.md` y en el PDF de Moodle.
7. **Contraste WCAG AA:** medirlo con una herramienta (por ejemplo el verificador de contraste del navegador).
