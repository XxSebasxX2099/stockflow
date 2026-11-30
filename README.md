# StockFlow

Sistema de inventario y movimientos de almacén. Proyecto final de la materia Cómputo en la Nube de la Universidad de Guanajuato.

Con StockFlow se registran productos y categorías, se capturan entradas y salidas, se consulta el kardex de cada producto, se revisan las alertas de stock bajo y se descarga el reporte de inventario. El stock de un producto nunca se edita a mano, solo cambia con entradas y salidas.

## Equipo

- Sebastián Adair López Gutiérrez
- Monica Regina González Granados

## Ligas

| Qué | Dónde |
|---|---|
| Sitio web | https://stockflow-ug.netlify.app |
| API | https://stockflow-api-3k0g.onrender.com/api/health |

La API está en el plan gratis de Render y se duerme cuando no se usa. La primera petición puede tardar cerca de un minuto en responder.

## Tecnologías

- Frontend con Nuxt 4, Vue 3, TypeScript, Tailwind CSS y Pinia
- Backend con Node.js, Express 5, TypeScript y Zod
- Base de datos PostgreSQL 17
- Contraseñas con bcrypt y sesiones con JWT
- Pruebas con Vitest y Supertest
- Docker Compose para el entorno local
- Netlify para el frontend y Render para la API y la base
- GitHub Actions para la integración continua

## Arquitectura

```mermaid
flowchart LR
  U[Usuario en el navegador] --> W[Sitio Nuxt<br>Netlify o nginx en Docker]
  W -->|peticiones con token JWT| A[API Express<br>Render o Docker]
  A --> D[(PostgreSQL)]
  G[GitHub] -->|push a main| W
  G -->|push a main| A
  G -->|cada PR| C[GitHub Actions<br>tipos, pruebas y build]
```

La API está separada en módulos. Cada módulo tiene las mismas capas.

```
routes      define la ruta y quién puede usarla
controller  lee la petición y regresa la respuesta
schema      valida los datos con Zod
service     aplica las reglas del negocio
repository  hace las consultas a PostgreSQL
```

## Estructura del repositorio

```
apps/
  api/          API en Express
    src/modules/  auth, users, products, categories, movements, alerts, reports
    tests/        pruebas de la API
  web/          sitio en Nuxt
database/
  migrations/   cambios a la base en orden, del 001 al 004
docker/         Dockerfile de la API, Dockerfile de la web y configuración de nginx
docs/
  uso.md        guía de uso de cada pantalla
  api.md        lista completa de rutas de la API
  backlog.md    tareas del equipo por semana
  pruebas.md    evidencias de las pruebas
  img/          capturas de la guía y de las pruebas
compose.yaml    entorno local con la base, la API y la web
render.yaml     configuración de Render
netlify.toml    configuración de Netlify
```

## Levantar el proyecto con Docker

Solo se necesita Docker Desktop.

```bash
git clone https://github.com/XxSebasxX2099/stockflow.git
cd stockflow
docker compose up -d --build
```

Se levantan tres contenedores.

| Contenedor | Qué es | Puerto en tu compu |
|---|---|---|
| stockflow-postgres | Base de datos | 5433 |
| stockflow-api | API | 4000 |
| stockflow-web | Sitio servido con nginx | 8080 |

Al arrancar, la API aplica las migraciones sola. Para cargar los datos de prueba hay que tener Node instalado, copiar `apps/api/.env.example` a `apps/api/.env` y correr el seed. El `.env.example` ya apunta a la base del contenedor.

```bash
npm install
cp apps/api/.env.example apps/api/.env
npm run db:seed
```

En PowerShell el segundo comando es `Copy-Item apps/api/.env.example apps/api/.env`.

Después se abre http://localhost:8080 y se entra con alguno de estos usuarios de prueba.

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@stockflow.test | admin12345 |
| Almacenista | almacen@stockflow.test | almacen12345 |

Estos usuarios solo existen en la base local. En producción el administrador se crea con las variables de Render y no se guarda en el repositorio.

Para apagar todo se usa `docker compose down`. Si se agrega `-v` también se borra la base.

## Desarrollo local

Para trabajar en el código con recarga automática se usa Docker solo para la base y la API, y el sitio se corre con Node en el puerto 3000.

```bash
npm install
docker compose up -d postgres api
npm run dev:web
```

El sitio queda en http://localhost:3000. Se puede usar al mismo tiempo que el del puerto 8080.

Si se quiere correr la API fuera de Docker, se usa el mismo `apps/api/.env` y se corre `npm run dev:api` en lugar de levantar el contenedor `api`.

## Variables de entorno

Cada carpeta tiene su `.env.example` con valores de ejemplo. Los archivos `.env` reales no se suben al repositorio.

| Variable | Dónde | Para qué sirve |
|---|---|---|
| DATABASE_URL | API | Conexión a PostgreSQL |
| PORT | API | Puerto donde escucha la API, por defecto 4000 |
| CORS_ORIGIN | API | Sitios que pueden usar la API, separados por coma |
| JWT_SECRET | API | Clave para firmar los tokens, mínimo 32 caracteres. Es obligatoria en producción |
| JWT_EXPIRES_IN | API | Cuánto dura la sesión, por defecto 8h |
| ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD | Render | Crean el primer administrador si todavía no existe |
| NUXT_PUBLIC_API_BASE | Web | Dirección de la API que usa el sitio |
| POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB, POSTGRES_PORT | Docker | Datos de la base local |
| API_PORT, WEB_PORT, WEB_API_BASE | Docker | Puertos y dirección de la API para los contenedores |

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev:api` | Corre la API con recarga automática |
| `npm run dev:web` | Corre el sitio con recarga automática en el puerto 3000 |
| `npm run db:migrate` | Aplica las migraciones pendientes |
| `npm run db:seed` | Carga categorías, productos, movimientos y usuarios de prueba |
| `npm run typecheck` | Revisa los tipos de la API y del sitio |
| `npm test` | Corre las pruebas de la API |
| `npm run build:api` | Compila la API |
| `npm run generate:web` | Genera el sitio estático |
| `npm run docker:up` | Igual que `docker compose up -d --build` |
| `npm run docker:down` | Apaga los contenedores |

## Roles

| Puede | Administrador | Almacenista |
|---|---|---|
| Ver productos, categorías, kardex, alertas y reporte | Sí | Sí |
| Registrar entradas y salidas | Sí | Sí |
| Crear y editar productos y categorías | Sí | No |
| Activar o desactivar productos | Sí | No |
| Crear, editar y desactivar usuarios | Sí | No |

## API

Todas las rutas empiezan con `/api`. Menos `/health` y `/auth/login`, todas piden el header `Authorization: Bearer <token>`.

| Método | Ruta | Quién | Qué hace |
|---|---|---|---|
| GET | /health | Público | Revisa que la API esté encendida |
| GET | /health/db | Público | Revisa la conexión con la base |
| POST | /auth/login | Público | Inicia sesión y regresa el token |
| GET | /auth/me | Con sesión | Regresa el usuario de la sesión |
| GET | /products | Con sesión | Lista productos con búsqueda y filtros |
| GET | /products/:id | Con sesión | Detalle de un producto |
| POST | /products | Admin | Crea un producto |
| PATCH | /products/:id | Admin | Edita o desactiva un producto |
| GET | /categories | Con sesión | Lista categorías |
| GET | /categories/:id | Con sesión | Detalle de una categoría |
| POST | /categories | Admin | Crea una categoría |
| PATCH | /categories/:id | Admin | Edita una categoría |
| GET | /movements | Con sesión | Kardex con saldo de cada movimiento |
| POST | /movements | Con sesión | Registra una entrada o salida |
| GET | /alerts | Con sesión | Productos agotados o en su mínimo |
| GET | /reports/inventory | Con sesión | Reporte de existencias |
| GET | /users | Admin | Lista usuarios |
| POST | /users | Admin | Crea un usuario |
| PATCH | /users/:id | Admin | Edita o desactiva un usuario |

Los ejemplos de cada ruta, los filtros y los errores están en [docs/api.md](docs/api.md).

## Pruebas e integración continua

Las pruebas de la API usan Vitest y Supertest. Revisan las validaciones, los permisos por rol, el inicio de sesión y las respuestas de error, y no necesitan base de datos.

```bash
npm test
```

En cada PR a `develop` o `main`, GitHub Actions revisa los tipos, corre las pruebas, compila la API y genera el sitio. Si algo falla, el PR sale en rojo.

## Despliegue

- **Render** lee `render.yaml`, construye la API con `docker/api.Dockerfile` desde la rama `main` y crea la base PostgreSQL. Al arrancar aplica las migraciones y crea el administrador si no existe.
- **Netlify** lee `netlify.toml`, genera el sitio con `npm run generate:web` desde `main` y publica la carpeta `apps/web/dist`.

Lo que se mergea a `main` se publica solo en los dos servicios.

## Forma de trabajo

- `main` tiene la versión publicada
- `develop` junta el trabajo de la semana
- `feature/*` es una rama por cada tarea nueva
- `fix/*` es una rama por cada corrección
- `docs/*` es una rama por cada cambio de documentación

Nadie sube cambios directo a `main` ni a `develop`. Todo entra por PR, la otra persona lo revisa y lo aprueba, y quien lo hizo le da merge. Las ramas no se borran después del merge.

## Más documentación

| Documento | Qué tiene |
|---|---|
| [Guía de uso](docs/uso.md) | Cómo usar cada pantalla, con capturas y un recorrido para la demostración |
| [API](docs/api.md) | Cada ruta con sus filtros, reglas, errores y ejemplos |
| [Backlog](docs/backlog.md) | Las tareas de cada semana, quién las hizo y en qué rama, y las mejoras futuras |
| [Pruebas](docs/pruebas.md) | Las pruebas automáticas, manuales, en pantalla y en producción |
