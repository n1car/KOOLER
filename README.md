# KOOLER — Bienestar Universitario

KOOLER es una aplicación web para organizar y gestionar las actividades de bienestar universitario, tomando como caso de estudio la Universidad Icesi. La idea es reunir en un solo lugar la información de las actividades y facilitar la participación de los estudiantes, el trabajo de los organizadores y el seguimiento de la asistencia.

## Funcionalidades principales

- **Gestión de actividades:** creación y cancelación de actividades, con información sobre sus fechas, categorías y cupos.
- **Inscripciones:** los estudiantes pueden inscribirse en las actividades disponibles, teniendo en cuenta los cupos y las condiciones de inscripción.
- **Control de asistencia:** registro de asistencia de los participantes por sesión.
- **Historial y valoraciones:** consulta de actividades y publicación de comentarios y valoraciones cuando la actividad ha finalizado.
- **Certificados:** gestión de certificados asociados a la participación y asistencia de los estudiantes.
- **Usuarios y permisos:** registro e inicio de sesión, con acceso a las funciones según el rol del usuario.

El frontend consume el backend real en los flujos de autenticación, actividades e inscripciones (F1), historial y valoraciones (F2), y asistencia y certificados (F3).

## Tecnologías utilizadas

| Componente | Tecnología |
|---|---|
| Frontend | Next.js, React y TypeScript |
| Backend | NestJS 11 |
| Base de datos | PostgreSQL 17 |
| ORM | TypeORM |
| Autenticación | JWT y Passport |
| Validación | class-validator y class-transformer |
| Contenedores | Docker Compose |
| Pruebas | Jest, Vitest y Playwright |

## Estructura del proyecto

```text
KOOLER/
├── backend/       # API, lógica de negocio y acceso a datos
├── frontend/      # Interfaz web
├── docs/          # Documentación y diseño del proyecto
├── AGENTS.md      # Instrucciones para trabajar en el repositorio
├── AI_USAGE.md    # Registro de uso de herramientas de IA
└── README.md
```

## Requisitos

Antes de ejecutar el proyecto, asegúrate de tener instalado:

- Node.js y npm.
- Docker Desktop con Docker Compose.
- Git.

## Cómo ejecutar el proyecto

### 1. Clonar el repositorio

```bash
git clone https://github.com/n1car/KOOLER.git
cd KOOLER
```

Para trabajar con la rama de integración del equipo:

```bash
git checkout dev
```

### 2. Configurar y levantar la base de datos

Desde la raíz del repositorio, ejecuta:

```bash
cd backend
docker compose up -d
```

Esto inicia los servicios definidos en el archivo `backend/compose.yaml`.

### 3. Configurar el backend

Instala las dependencias:

```bash
cd backend
npm install
```

Configura las variables de entorno requeridas por el backend. Consulta el archivo de validación de configuración y la configuración de TypeORM para verificar los nombres y valores necesarios en tu entorno local.

No utilices credenciales reales ni secretos de producción en archivos que vayan a subirse al repositorio.

Inicia el servidor en modo desarrollo:

```bash
npm run start:dev
```

La API está disponible en:

`http://localhost:3000/api`

El endpoint de salud es:

`http://localhost:3000/api/health`

### 4. Ejecutar el frontend

Abre otra terminal desde la raíz del repositorio:

```bash
cd frontend
npm install
npm run dev
```

Next.js iniciará el servidor de desarrollo en `http://localhost:3001`.

Copia `frontend/.env.example` a `frontend/.env.local` y ajusta `NEXT_PUBLIC_API_URL` si el backend no está en `http://localhost:3000/api`. El frontend consume el backend real, por lo que requiere Docker y el backend encendidos.

## Usuarios de prueba

En el entorno de desarrollo se pueden crear usuarios de demostración mediante el proceso de seed, según la configuración del backend.

Las cuentas de demostración no deben utilizarse en producción. Si necesitas las credenciales locales, revisa la configuración de seed del proyecto.

## Plan D3 — Reparto detallado por integrante

**Base de partida:** `dev` ya contiene el backend completo (F1, F2 y F3) y el prototipo visual del frontend. En D3 cada integrante conecta sus pantallas al backend real, termina su diseño y cubre los estados de interfaz.

**Objetivo de la entrega:** que el frontend consuma el backend con sesión real, permisos por rol, manejo de errores y al menos **2 de las 3 funcionalidades de punta a punta**.

### Estado D3 y faltantes (actualizado 2026-11-30)

| Integrante | Funcionalidad | Backend | Frontend | Estado D3 |
| :--- | :--- | :--- | :--- | :--- |
| **N (Nico)** | Base + F1 | Auth/JWT/roles, setup, Docker, actividades, inscripciones, catálogos y despliegue Neon/Render. | Bienvenida, Home, Detalle, Mis Inscripciones, Detalle admin y Crear actividad. | **F1 completo de punta a punta**; sin edición de actividades por alcance. |
| **J (Jhon)** | F2 | Reseñas, historial y retroalimentación del organizador. | Login, Registro y Cuenta creada integrados; detalle, Historial, valoraciones y Retroalimentación conectados a la API. | **Auth y F2 conectados**; login/logout verificado manualmente y flujos de escritura cubiertos por smoke API. |
| **S (Samuel)** | F3 | Asistencia por sesión, cálculo de porcentaje y certificados PDF. | Panel Mis Actividades, Control de Asistencia y Mi Progreso/Certificado conectados a la API. | **F3 completo de punta a punta**; `mock.ts` eliminado. |

**Bloqueante para D3 (mínimo 2 de 3 funcionalidades de punta a punta):**

* [x] **J:** F2 conectado en el frontend: `GET /api/history`, `POST /api/reviews`, `GET /api/reviews/organizer/activity/:activityId` y lectura pública del detalle.
* [x] **S:** F3 conectado en el frontend: asistencia, elegibilidad, certificados y descarga del PDF.
* [x] **N:** métodos y tipos de historial, reseñas, asistencia y certificados en `frontend/src/lib/api.ts` y `frontend/src/lib/types.ts`.
* [x] F1, F2 y F3 conectadas de punta a punta en el frontend.
* [x] **N:** crear actividad con ubicación por texto (`locationName`), sesiones única/múltiple y certificación opcional elegida por el organizador.
* [x] **N:** eliminar `frontend/src/lib/mock.ts`; todas las pantallas usan la API real.

**Checklist de rúbrica D3:**

* [x] El frontend consume el backend real (F1 y autenticación).
* [x] Inicio y cierre de sesión integrados; token enviado en las peticiones.
* [x] Rutas protegidas por rol (`RequireRole`) y manejo de 401/403.
* [x] Hook personalizado (`useAuth`) en uso.
* [x] Tres funcionalidades principales conectadas de punta a punta (F1, F2 y F3).
* [x] Estados de carga, error, vacío y éxito auditados en F2/F3; ajustes aplicados en Mis Inscripciones, Historial y Progreso.
* [x] Casos de prueba manuales documentados; login/logout verificado manualmente y flujos de escritura con smoke API.
* [x] Registro de problemas y decisiones de D3.
* [x] Backend desplegado y estable (`kooler-api-neon` + Neon).
* [x] Frontend desplegado (`kooler-web-neon`).

### Fase 0 — Infraestructura compartida (bloquea a todos)

Responsable: **N**, con revisión de J y S.

* Cliente HTTP único (`frontend/src/lib/api.ts`) con `NEXT_PUBLIC_API_URL`.
* Manejo del token: guardar, enviar `Authorization: Bearer` y limpiar al cerrar sesión.
* `AuthContext` + hook `useAuth` con usuario y rol.
* Guardas de ruta por rol y redirección en 401/403.
* Componentes reutilizables de carga, error, vacío y éxito.
* Cierre de sesión visible en los shells de estudiante y organizador.
* Variables documentadas en `frontend/.env.example`.

### Persona N (Nico) — Infraestructura + Funcionalidad 1

**Estado:** completado en `dev` (Fase 0 + F1 + cliente API de F2/F3 + despliegue Neon/Render). La edición de actividades no forma parte del alcance.

**Pantallas a cargo:** Bienvenida, Home del estudiante, Detalle de actividad, Mis Inscripciones, Detalle admin y Crear actividad.

**Tareas:**

* Completar la Fase 0 (API client, auth context, guards, estados).
* Home: listado real con búsqueda, filtro por categoría, cupos y estado.
* Detalle: datos reales de la actividad, sesiones y organizador.
* Inscripción: `POST /api/activities/:id/enroll`; manejar 400 por duplicado, cupo agotado, plazo vencido o actividad no activa.
* Mis Inscripciones: `GET /api/activities/my-enrollments`.
* Panel del organizador: filtrar sus actividades, métricas reales de activas/finalizadas/inscritos.
* Crear actividad: formulario conectado, ubicación por texto (`locationName`), cantidad de sesiones con fecha/hora y opción del organizador para activar certificados.
* Detalle admin: mismo lenguaje visual del detalle estudiantil, sesiones reales (`GET/POST /api/activities/:id/sessions`), inscritos reales (`GET /api/activities/:id/enrollments`) y finalización (`PATCH /api/activities/:id` con `status: FINISHED`).
* Reglas de sesión: tanto las actividades de una sesión como las de varias permiten asistencia por sesión; el certificado es opcional y requiere cumplir la elegibilidad vigente.
* Despliegue: backend `kooler-api-neon` y frontend `kooler-web-neon` en Render, con Neon y verificación de health/CORS.

**Endpoints que consume:** `/api/auth`, `/api/activities` (`POST` acepta `locationName` opcional y resuelve/crea la ubicación), `/api/activities/:id`, `/api/activities/:id/enroll`, `/api/activities/my-enrollments`, `/api/activities/:id/enrollments`, `/api/activities/:id/sessions`, `/api/activity-types`, `/api/locations`.

**Archivos clave:** `frontend/src/lib/api.ts`, `frontend/src/lib/auth.tsx`, `frontend/src/components/RequireRole.tsx`, `frontend/src/components/AppShell.tsx`, `frontend/src/app/(student)/home/page.tsx`, `frontend/src/app/(student)/my-enrollments/page.tsx`, `frontend/src/app/activities/[id]/page.tsx`, `frontend/src/app/(organizer)/organizer/activities/page.tsx`, `frontend/src/app/(organizer)/organizer/activities/new/page.tsx`, `frontend/src/app/(organizer)/organizer/activities/[id]/page.tsx`.

**Criterios de aceptación:**

* Un estudiante se inscribe y ve la actividad en Mis Inscripciones sin recargar datos falsos.
* El organizador crea una actividad y la ve en su panel; puede abrir control de asistencia para cada sesión y decide si la actividad emite certificados.
* Las actividades finalizadas no aparecen en Home ni en Mis Inscripciones.
* Los errores del backend se muestran en pantalla (cupo, duplicado, plazo).
* `npm run lint` y `npm run build` en verde.

### Persona J (Jhon) — Autenticación + Funcionalidad 2

**Estado:** autenticación completa; F2 backend y frontend conectados a la API. Login/logout verificado manualmente y escritura de reseñas cubierta por smoke API.

**Pantallas a cargo:** Login, Registro, Cuenta creada, Historial, Valoraciones y Retroalimentación.

**Tareas:**

* Login y Registro conectados a `/api/auth/login` y `/api/auth/register`.
* Guardar la sesión y redirigir según el rol (estudiante u organizador).
* Cierre de sesión y protección de rutas.
* Historial real: `GET /api/history`.
* Valoraciones: crear reseña con `POST /api/reviews` (5 estrellas + comentario).
* Manejar 400 por rango inválido y 409 por reseña duplicada.
* Retroalimentación del organizador: `GET /api/reviews/organizer/activity/:activityId` (solo lectura).
* Comentarios públicos en el detalle: `GET /api/reviews/activity/:activityId`.

**Endpoints que consume:** `/api/auth/login`, `/api/auth/register`, `/api/auth/profile`, `/api/reviews`, `/api/reviews/activity/:activityId`, `/api/reviews/organizer/activity/:activityId`, `/api/history`.

**Archivos clave:** `frontend/src/app/login/page.tsx`, `frontend/src/app/register/page.tsx`, `frontend/src/app/account-created/page.tsx`, `frontend/src/app/(student)/history/page.tsx`, `frontend/src/app/(organizer)/organizer/activities/[id]/feedback/page.tsx`.

**Criterios de aceptación:**

* Login y logout funcionan de extremo a extremo con token real.
* Un organizador no puede calificar y un estudiante sí.
* El historial y las reseñas provienen del backend.
* Errores de autenticación y autorización visibles en la interfaz.

### Persona S (Samuel) — Funcionalidad 3 + smoke de despliegue

**Estado:** F3 completo; Panel Mis Actividades, Control de Asistencia y Mi Progreso/Certificado conectados a la API. `mock.ts` eliminado.

**Pantallas a cargo:** Panel Mis Actividades, Control de Asistencia y Mi Progreso / Mi Certificado.

**Tareas:**

* Panel del organizador con actividades, sesiones e inscritos reales.
* Control de Asistencia: crear sesión, registrar `PRESENT`/`ABSENT` y leer la asistencia de la sesión.
* Mi Progreso: `GET /api/certificates/activities/:activityId/eligibility`.
* Mis Certificados: `GET /api/certificates` y descarga del PDF.
* Verificar el despliegue de `kooler-api-neon` y `kooler-web-neon` (hecho por N) y que el frontend apunte al backend desplegado.
* Ejecutar el smoke en producción y revisar CORS.

**Endpoints que consume:** `/api/activities/:id/sessions`, `/api/activities/:id/sessions/:sessionId/attendance`, `/api/certificates`, `/api/certificates/activities/:activityId/eligibility`, `/api/certificates/:certificateId/download`.

**Archivos clave:** `frontend/src/app/(organizer)/organizer/activities/page.tsx`, `frontend/src/app/(organizer)/organizer/activities/[id]/attendance/page.tsx`, `frontend/src/app/(student)/progress/page.tsx`, `backend/compose.yaml`, `backend/scripts/smoke.ps1`.

**Criterios de aceptación:**

* El organizador registra asistencia y el estudiante ve su elegibilidad.
* El certificado se descarga como PDF.
* Backend y BD accesibles por URL pública.
* `npm run smoke` en verde contra el ambiente desplegado.

### Despliegue — Render + Neon

**Estado actual (cuenta de Nico):**

* Backend: `kooler-api-neon` → `https://kooler-api-neon.onrender.com`
* Frontend: `kooler-web-neon` → `https://kooler-web-neon.onrender.com`
* Base de datos: Neon (branch `production`), conectada con `DATABASE_URL_UNPOOLED`.
* El servicio anterior `kooler-api` (cuenta de Samuel) sigue existiendo; esta configuración es independiente.

**Verificación:**

1. `GET https://kooler-api-neon.onrender.com/api/health` debe responder `database: up`.
2. `GET https://kooler-web-neon.onrender.com/` debe responder 200.
3. Probar registro/login real. En producción no se crean usuarios demo.

**Notas:** el backend prefiere `DATABASE_URL_UNPOOLED` porque ejecuta `synchronize` al iniciar; `DATABASE_URL` (pooled) queda como alternativa. `synchronize: true` crea las tablas al primer arranque y el seed crea roles/catálogos.

### Flujos mínimos de D3

| Flujo | Meta |
| :--- | :--- |
| Autenticación y autorización | Obligatorio de punta a punta (J) — **completo** |
| F1 — Actividades e inscripciones | Obligatorio de punta a punta (N) — **completo** |
| F3 — Asistencia y certificados | Obligatorio de punta a punta (S) — **completo** |
| F2 — Reseñas e historial | Historial, valoraciones y retroalimentación conectados (J) — **completo** |

### Orden de trabajo y dependencias

1. N entrega la Fase 0 (API client, auth context, guards y estados). **Hecho.**
2. J integra login/registro y deja el token funcionando. **Hecho.**
3. En paralelo: N integra F1, S integra F3 y J integra F2. **F1, F2 y F3 integradas.**
4. N publica backend, frontend y BD en Render/Neon; todos apuntan a la URL pública. **Hecho.**
5. Pruebas manuales por flujo, README de integración y ensayo de sustentación. **Checklist documentado; smoke API ejecutado y login verificado manualmente.**

### Pruebas y evidencias de D3

**Casos de prueba manuales:**

Un caso de prueba manual es una lista de pasos que una persona ejecuta en la interfaz y un resultado esperado que se registra como evidencia. Los flujos que escriben datos se validan también con el smoke API para no depender solo de clics durante la sustentación.

| Flujo | Pasos | Resultado esperado | Evidencia |
| :--- | :--- | :--- | :--- |
| Login/logout | Entrar como estudiante, cerrar sesión y volver a entrar. | Token real, redirección por rol y sesión limpiada. | Verificación manual |
| Ruta protegida | Abrir `/organizer/activities` como estudiante. | Redirección o 403 visible; el backend también rechaza. | Pruebas de backend |
| F1 — Inscripción | Buscar actividad, abrir detalle e inscribirse. | Inscripción creada y visible en Mis Inscripciones. | Smoke API |
| F1 — Organizador | Crear actividad, verla en el panel y finalizarla. | Actividad persistida y estado actualizado. | Smoke API |
| F2 — Historial y reseña | Abrir Historial, calificar con estrellas y comentario. | Reseña creada, promedio actualizado y comentario público. | Smoke API |
| F2 — Retroalimentación | Abrir feedback como organizador. | Solo lectura; el organizador no modifica ni elimina reseñas. | Smoke API |
| F3 — Asistencia | Crear sesión, marcar PRESENT/ABSENT y consultar. | Asistencia persistida por sesión. | Smoke API |
| F3 — Certificado | Ver progreso, elegibilidad y descargar PDF. | Porcentaje correcto; una sesión también puede certificar si se configura y cumple el requisito. | Pruebas de backend y frontend |

**Evidencias:**

* Verificación local del código actual: backend `npm test` **120/120**, lint y build; frontend `npm test` **28/28**, lint, build y E2E **7/7**.
* Las pruebas E2E del frontend usan respuestas simuladas del API. Comprueban crear/finalizar e inscribirse en actividades (F1), enviar/consultar reseñas (F2), registrar asistencia y consultar elegibilidad para certificado (F3); no sustituyen las pruebas contra un backend real.
* La verificación manual de login/logout y el smoke desplegado **27/27** constan como evidencia histórica del equipo; no se repitieron en esta revisión.
* No se repitió el smoke de producción porque crea registros persistentes. La prueba E2E del backend tampoco se ejecutó localmente, pues requiere Docker/PostgreSQL en `localhost:5433`.
* Frontend actualizado a Next.js **16.4.6**. Se usa una pila de fuentes del sistema para que el build no dependa de descargar Google Fonts.
* URLs: backend `https://kooler-api-neon.onrender.com`, frontend `https://kooler-web-neon.onrender.com`.

**Problemas y decisiones de D3:**

* **Neon + `synchronize`:** se usa `DATABASE_URL_UNPOOLED` (conexión directa) para evitar problemas de PgBouncer al crear el esquema.
* **Render free:** el primer request tras inactividad tarda ~50 s; el frontend usa `npm install --include=dev` para que el build tenga TypeScript/Tailwind.
* **Dos cuentas de Render:** el servicio del equipo sigue en la cuenta de Samuel (`kooler-api`); la demo de Nico usa `kooler-api-neon` y `kooler-web-neon`.
* **Sin edición de actividades:** el frontend no expone edición de actividades creadas; `PATCH /api/activities/:id` se usa solo para cambios de estado como finalizar.
* **Sesiones y certificación:** todas las sesiones admiten asistencia. `isCertifiable` decide si una actividad de una o varias sesiones puede emitir certificados.
* **Datos mock:** `frontend/src/lib/mock.ts` fue eliminado; F1, F2 y F3 consumen la API real.
* **Auto-deploy:** `render.yaml` declara `autoDeployTrigger: commit`, pero el último push requirió despliegue manual; revisar el auto-deploy en el panel de Render.

### Límite de commits para D3

* Máximo **15 commits por persona** (recomendado 8–12), agrupando cambios lógicos completos.

## API

La API utiliza el prefijo `/api`.

### Autenticación — `/api/auth`

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| `POST` | `/api/auth/register` | Público | Registra un usuario. |
| `POST` | `/api/auth/login` | Público | Inicia sesión y devuelve la información de autenticación. |
| `GET` | `/api/auth/profile` | Autenticado | Consulta el perfil del usuario autenticado. |

### Actividades — `/api/activities`

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/activities` | Público o autenticado | Consulta las actividades y sus filtros disponibles. |
| `GET` | `/api/activities/:id` | Público o autenticado | Consulta el detalle de una actividad. |
| `POST` | `/api/activities` | Organizador | Crea una actividad; acepta `sessions` para crear el calendario completo y `isCertifiable` para configurar la emisión opcional dentro de la misma transacción. |
| `PATCH` | `/api/activities/:id` | Organizador propietario | Actualiza el estado y permite cambiar `isCertifiable`. No expone un formulario de edición de datos desde el frontend. |
| `DELETE` | `/api/activities/:id` | Organizador autorizado | Cancela una actividad sin eliminarla. |
| `DELETE` | `/api/activities/:id/permanent` | Organizador propietario | Elimina sesiones y actividad si no hay inscripciones, asistencias, reseñas ni certificados; responde `409 Conflict` si hay registros protegidos. |
| `POST` | `/api/activities/:id/enroll` | Estudiante | Solicita la inscripción a una actividad. |
| `GET` | `/api/activities/:id/enrollments` | Organizador autorizado | Consulta las inscripciones de una actividad propia. |
| `GET` | `/api/activities/my-enrollments` | Estudiante | Consulta las inscripciones del estudiante autenticado. |
| `GET` | `/api/activities/:id/sessions` | Público | Lista las sesiones de una actividad. |
| `POST` | `/api/activities/:id/sessions` | Organizador autorizado | Crea una sesión de la actividad. |
| `GET` | `/api/activities/:activityId/sessions/:sessionId/attendance` | Organizador propietario | Consulta la asistencia de una sesión. |
| `POST` | `/api/activities/:activityId/sessions/:sessionId/attendance` | Organizador propietario | Registra asistencia para actividades de una o varias sesiones cuando la sesión indicada terminó en `America/Bogota` y la actividad está `ACTIVE` o `FINISHED`. |

### Catálogos — `/api/activity-types` y `/api/locations`

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/activity-types` | Público | Lista las categorías de actividad. |
| `GET` | `/api/locations` | Público | Lista las ubicaciones disponibles. |

### Historial — `/api/history`

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/history` | Estudiante | Lista las actividades finalizadas del estudiante, su asistencia y si ya las calificó. |

### Reseñas — `/api/reviews`

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/reviews/activity/:activityId` | Público | Consulta el promedio y los comentarios públicos de una actividad. |
| `POST` | `/api/reviews` | Estudiante | Crea una reseña (1–5 estrellas y comentario opcional) para una actividad finalizada a la que asistió. |
| `GET` | `/api/reviews/organizer/activity/:activityId` | Organizador propietario | Consulta la retroalimentación de su actividad en solo lectura. |

### Asistencia — `/api/activities/:activityId/sessions/:sessionId/attendance`

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/activities/:activityId/sessions/:sessionId/attendance` | Organizador propietario | Consulta la asistencia registrada en una sesión. |
| `POST` | `/api/activities/:activityId/sessions/:sessionId/attendance` | Organizador propietario | Registra `PRESENT` o `ABSENT` para un estudiante en una sesión. |

### Certificados — `/api/certificates`

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/certificates` | Estudiante | Lista los certificados emitidos para actividades que actualmente tienen `isCertifiable` activado. |
| `GET` | `/api/certificates/activities/:activityId/eligibility` | Estudiante | Consulta el porcentaje de asistencia y la elegibilidad para certificar en actividades de una o varias sesiones. |
| `GET` | `/api/certificates/:certificateId/download` | Estudiante propietario | Descarga el PDF si la actividad continúa configurada como certificable. |

### Salud — `/api/health`

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/health` | Público | Verifica el estado del backend y de la conexión con PostgreSQL. |

Los permisos, validaciones y condiciones específicas se aplican desde el backend.

Para consultar la implementación de asistencia, certificados y valoraciones, revisa los controladores y módulos correspondientes en `backend/src`.

## Pruebas

Backend:

```bash
cd backend
npm run lint
npm run build
npm test
```

Frontend:

```bash
cd frontend
npm run lint
npm run build
npm test
npm run e2e
```

Las pruebas E2E del frontend arrancan Next.js automáticamente y simulan las respuestas del API, por lo que validan la interfaz sin modificar la base de datos.

El E2E del backend (`npm run test:e2e` en `backend/`) requiere Docker con PostgreSQL local en `localhost:5433` y la base `kooler_db`.

## Despliegue

### Base de datos en Neon (desarrollo local)

El backend soporta `DATABASE_URL`/`DATABASE_URL_UNPOOLED` y lee `../.env.local` además de `backend/.env`.

1. `neon login` en la raíz (abre el navegador; completa el inicio de sesión).
2. `neon deploy` en la raíz: provisiona los servicios de `neon.ts` y escribe `.env.local` con `DATABASE_URL` y `DATABASE_URL_UNPOOLED`.
3. `npm run start:dev` en `backend/`: TypeORM usa la URL directa (`DATABASE_URL_UNPOOLED`) y crea el esquema con `synchronize`.
4. Verifica `GET http://localhost:3000/api/health` y prueba login/registro.

### Backend y frontend en Render

El blueprint `render.yaml` publica `kooler-api-neon` y `kooler-web-neon` en la región Ohio y espera la URL de Neon.

1. En Render → servicio `kooler-api-neon` → *Environment*, define `DATABASE_URL_UNPOOLED` con la URL directa de Neon y `DB_SSL=true`.
2. **Redespliegue:** *Manual Deploy* → *Deploy latest commit*. En los logs debe aparecer `Nest application successfully started`.
3. **Verificación:** `GET https://kooler-api-neon.onrender.com/api/health` y un registro/login real.

> `synchronize: true` crea el esquema en el primer arranque y el seed crea roles y catálogos. En `NODE_ENV=production` no se crean usuarios demo: regístralos con `POST /api/auth/register` o desde el frontend.

El frontend `kooler-web-neon` define `NEXT_PUBLIC_API_URL=https://kooler-api-neon.onrender.com/api`. El estado del backend puede consultarse en `https://kooler-api-neon.onrender.com/api/health`.

## Documentación adicional

En la carpeta [`docs/`](./docs/) se encuentran los documentos de apoyo del proyecto:

- [Requerimientos](./docs/Requerimientos.md)
- [Diseño de base de datos](./docs/Diseño%20base%20de%20datos.md)
- [Arquitectura](./docs/Arquitectura%20inicial.md)
- [Funcionalidades](./docs/Funcionalidades.md)
- [Plan de trabajo](./docs/Plan%20de%20trabajo.md)
- [Taller y rúbrica del proyecto](./docs/Taller%20y%20rubrica%20del%20proyecto.md)

También puedes consultar [`AGENTS.md`](./AGENTS.md) para las instrucciones de trabajo del repositorio y [`AI_USAGE.md`](./AI_USAGE.md) para el registro del uso de herramientas de inteligencia artificial.

## 📝 Registro de Uso de IA
Ver detalles en el archivo obligatorio [`AI_USAGE.md`](./AI_USAGE.md).
