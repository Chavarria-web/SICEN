# SICEN – Sistema de Gestión de Censos Escolares

Aplicación web para el **Ministerio de Educación Pública (MEP)** que centraliza el levantamiento, registro, seguimiento y validación de la información estadística de los centros educativos públicos y privados.

- La **Jefatura de la DAE** diseña los formularios, configura los censos, administra colaboradores, centros y ofertas, y consulta informes.
- Los **Directores** de los centros completan y envían los formularios de los censos abiertos para su centro.
- Los **Técnicos de la DAE** revisan los envíos de su ámbito: los aceptan o los devuelven con un motivo para que el centro los corrija.
- Cada gestión queda registrada en un historial auditable y el centro recibe notificaciones.

> Proyecto Integrador 1 – Universidad CENFOTEC (SOFT-11).
> Equipo: Edwin Alberto Chavarría Rojas · Kendall Adolfo Segura Arias · Kai Leiva Chavarria.

## Tecnologías

| Capa | Tecnología |
|---|---|
| Backend | Node.js, **NestJS 10**, TypeScript, Mongoose 8 |
| Base de datos | **MongoDB Atlas** (NoSQL en la nube) |
| Seguridad | JWT (Passport), guards por rol, bcrypt, `class-validator` |
| Frontend | **React 19**, Vite, **Bootstrap 5.3**, React Router |
| Pruebas | Jest (backend), Vitest + Testing Library (frontend) |

## Estructura del repositorio

```
SICEN/
├── BackEnd/            API REST (NestJS)
│   ├── src/            módulos: auth, usuarios, formularios, censos, envios-censo,
│   │                   gestiones, notificaciones, centros-educativos, ofertas-educativas
│   ├── src/seed.ts     datos de demostración
│   └── .env.example    plantilla de variables de entorno
├── FrontEnd/           Interfaz (React + Vite + Bootstrap)
│   ├── src/pages/      una página por pantalla
│   └── .env.example
└── docs/               ERS, análisis y diseño, base de datos, trazabilidad, plan de pruebas
```

## Requisitos previos

- **Node.js 20.19+ o 22.12+** (LTS) y **npm**.
- **Git**.
- Una cuenta de **MongoDB Atlas** con un clúster, un usuario de base de datos y su IP permitida en *Network Access*.

## Instalación y configuración

### 1. Clonar

```bash
git clone https://github.com/Chavarria-web/SICEN.git
cd SICEN
```

### 2. Backend

```bash
cd BackEnd
npm install
cp .env.example .env        # Windows (PowerShell): copy .env.example .env
```

Edite `BackEnd/.env`:

| Variable | Descripción | Ejemplo |
|---|---|---|
| `MONGODB_URI` | Cadena de conexión de Atlas (la base se llama `SICEN`) | `mongodb+srv://<usuario>:<clave>@<cluster>.mongodb.net/SICEN?retryWrites=true&w=majority` |
| `PORT` | Puerto de la API (opcional) | `3000` |
| `JWT_SECRET` | Secreto para firmar los tokens. **Obligatorio** | cadena aleatoria larga |

Generar un `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('base64'))"
```

### 3. Frontend

```bash
cd FrontEnd
npm install
cp .env.example .env
```

`FrontEnd/.env` contiene `VITE_API_URL=http://localhost:3000` (la URL de la API).

> Los archivos `.env` están en `.gitignore`: **nunca** suba credenciales a GitHub.

### 4. Datos de demostración (opcional, recomendado)

```bash
cd BackEnd
npm run seed
```

Crea (sin duplicar si se ejecuta de nuevo) una oferta, un centro, un formulario de 10 preguntas, un censo abierto y tres usuarios. Todos con la contraseña **`Sicen2026!`**:

| Rol | Correo |
|---|---|
| Jefatura DAE | `jefatura@sicen.test` |
| Técnico DAE (ámbito: Dirección Regional de Heredia) | `tecnico@sicen.test` |
| Director (Escuela Central de Heredia) | `director@sicen.test` |

> Cambie estas contraseñas fuera de un entorno de demostración.

## Dependencias

Se instalan con `npm install` en cada carpeta (versiones fijadas en `package.json` y `package-lock.json`).

**Backend:** `@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`, `@nestjs/config`, `@nestjs/mongoose`, `mongoose`, `@nestjs/jwt`, `@nestjs/passport`, `passport`, `passport-jwt`, `@nestjs/mapped-types`, `bcrypt`, `class-validator`, `class-transformer`, `reflect-metadata`, `rxjs`. Desarrollo: `@nestjs/cli`, `@nestjs/testing`, `jest`, `ts-jest`, `typescript`, `ts-node`, `prettier` y tipos.

**Frontend:** `react`, `react-dom`, `react-router-dom`, `bootstrap`. Desarrollo: `vite`, `@vitejs/plugin-react`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `eslint` y sus complementos.

## Comandos

| Dónde | Comando | Qué hace |
|---|---|---|
| `BackEnd/` | `npm run start:dev` | API en modo desarrollo con recarga (puerto 3000) |
| `BackEnd/` | `npm run build` / `npm run start:prod` | Compila / ejecuta la versión compilada |
| `BackEnd/` | `npm run seed` | Carga los datos de demostración |
| `BackEnd/` | `npm test` | Pruebas unitarias y de seguridad (Jest) |
| `FrontEnd/` | `npm run dev` | Interfaz en modo desarrollo (`http://localhost:5173`) |
| `FrontEnd/` | `npm run build` / `npm run preview` | Versión de producción / vista previa |
| `FrontEnd/` | `npm test` | Pruebas de componentes y del cliente de la API (Vitest) |
| `FrontEnd/` | `npm run lint` | Revisión con ESLint |

**Orden para ejecutar:** 1) `npm run start:dev` en `BackEnd` (debe mostrar `Servidor corriendo en http://localhost:3000`); 2) `npm run dev` en `FrontEnd`; 3) abrir `http://localhost:5173` e ingresar con un usuario de demostración.

### Recorrido de demostración (menos de 30 segundos por flujo)

1. **Director** (`director@sicen.test`): *Mis censos* → **Iniciar** → responder → **Enviar a revisión**.
2. **Técnico** (`tecnico@sicen.test`): *Revisión* → **Revisar** → **Aceptar** o **Devolver** (con motivo).
3. **Director**: *Notificaciones* muestra el aviso; si fue devuelto, corrige y reenvía.
4. **Jefatura** (`jefatura@sicen.test`): *Informes* → elegir el censo → **Descargar CSV**.

### Problemas frecuentes

- **`querySrv ECONNREFUSED`**: `main.ts` ya fuerza los DNS `1.1.1.1` y `8.8.8.8`.
- **`JWT_SECRET no está configurado`**: falta la variable o el `.env` no está en `BackEnd/`.
- **Error de autenticación o *timeout* con Atlas**: revise usuario y clave en `MONGODB_URI` y que su IP esté en *Network Access*.
- **`Failed to fetch` o error de CORS**: confirme que el backend está activo y que `VITE_API_URL` apunta a su puerto (reinicie `npm run dev` tras cambiar `.env`).

## Pantallas por rol

| Rol | Pantallas |
|---|---|
| Todos | Inicio de sesión · Notificaciones · Tema claro/oscuro/automático |
| Jefatura | Censos · Formularios (lista y nuevo) · Colaboradores · Centros y ofertas · Revisión · Informes |
| Técnico | Revisión (lista y detalle) · Informes |
| Director | Mis censos · Llenado y envío del formulario · Historial |

La interfaz usa Bootstrap (rejilla responsiva), etiquetas semánticas, modo claro/oscuro con media queries y mensajes de error en pantalla (sin `alert()`).

## API REST

Sin prefijo global. **Todas las rutas exigen `Authorization: Bearer <token>` salvo `POST /auth/login`.** Se responde 401 sin token válido y 403 si el rol no corresponde. Las actualizaciones aceptan `PUT` y `PATCH`.

| Recurso | Endpoints | Rol |
|---|---|---|
| Autenticación | `POST /auth/login` | Público |
| Usuarios | `POST/GET /usuarios` · `GET/PUT/PATCH/DELETE /usuarios/:id` (DELETE desactiva) | Jefatura |
| Formularios | `POST/GET /formularios` · `GET/PUT/PATCH/DELETE /formularios/:id` · `POST /formularios/:id/duplicar` | Escritura: Jefatura · Lectura: todos |
| Censos | `POST/GET /censos` · `GET/PUT/PATCH/DELETE /censos/:id` · `PUT/PATCH /censos/:id/estado` · `GET /censos/:id/avance` · `GET /censos/:id/informe` | Escritura: Jefatura · Avance e informe: Jefatura y Técnico |
| Envíos | `POST /envios-censo` · `GET /envios-censo` · `GET /envios-censo/:id` · `PUT /envios-censo/:id/respuestas` · `PATCH …/enviar` · `PATCH …/devolver` · `PATCH …/aceptar` | Director (crear, llenar, enviar) · Técnico y Jefatura (aceptar, devolver) |
| Gestiones | `POST /gestiones` · `GET /gestiones/envio/:envioId` | Escritura: Jefatura · Lectura: todos |
| Notificaciones | `POST /notificaciones` · `GET /notificaciones/destinatario/:id` (`/no-leidas`) · `PATCH …/leer-todas` · `PATCH /notificaciones/:id/leer` | Cada usuario las suyas |
| Centros y ofertas | `/centros-educativos` y `/ofertas-educativas` (crear, listar, `GET/PUT/PATCH/DELETE /:id`) | Escritura: Jefatura · Lectura: todos |

### Reglas de negocio

- **Censo:** `Borrador → Abierto ⇄ Pausado → Cerrado`; `Anulado` desde cualquier estado no final. Abrirlo exige fechas de apertura y cierre. Solo se elimina en `Borrador`.
- **Envío:** `Pendiente → EnProgreso → Enviado → Aceptado`, o `Enviado → Devuelto → EnProgreso → Enviado`. Solo se llena o envía con el censo `Abierto` y todas las preguntas obligatorias respondidas.
- Un centro tiene **un envío por formulario y censo**, y solo para formularios cuya oferta educativa tenga autorizada.
- Formularios de 10 a 100 preguntas; un formulario asignado a un censo no se puede eliminar.
- Un Director solo opera el envío de **su** centro; un Técnico solo ve los centros de su dirección regional o circuito.
- Al aceptar o devolver un envío se notifica a los directores del centro y se registra la gestión.

## Documentación

| Documento | Contenido |
|---|---|
| [`docs/ers-censos.md`](docs/ers-censos.md) | Especificación de requerimientos, historias de usuario, validaciones con el cliente |
| [`docs/sds-sicen.md`](docs/sds-sicen.md) | Análisis y diseño: arquitectura, API, seguridad, frontend, casos de uso |
| [`docs/diseno-base-de-datos.md`](docs/diseno-base-de-datos.md) | Diseño de las 8 colecciones de MongoDB |
| [`docs/matriz-de-trazabilidad.md`](docs/matriz-de-trazabilidad.md) | RF ↔ HU ↔ CU ↔ endpoint ↔ pantalla ↔ colección ↔ pruebas |
| [`docs/plan-de-pruebas.md`](docs/plan-de-pruebas.md) | 85 casos de prueba y resultados de la ejecución automatizada |
| [`docs/registro-de-errores.md`](docs/registro-de-errores.md) | Errores detectados y su corrección |
| [`docs/mapa-de-sitio.md`](docs/mapa-de-sitio.md) | Navegación por rol |
| [`docs/entrega-final.md`](docs/entrega-final.md) | Datos de la entrega (integrantes, repositorio, rama) |

## Convenciones del equipo

- **Archivos** en minúsculas separados por guiones; variables y funciones en `camelCase`.
- **Ramas:** `main` (estable), `feature/*`, `fix/*`, `docs/*`.
- **Commits:** `[init]`, `[new]`, `[improved]`, `[fixed]`, `[update]`, con una descripción clara.
