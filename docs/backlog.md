# Backlog de StockFlow

Historias y tareas del equipo, con quién las hizo y en qué rama. Cada tarea fue una rama y un pull request revisado por la otra persona.

## Semana 1: fundamentos y primer despliegue

| Tarea | Responsable | Rama | Estado |
| --- | --- | --- | --- |
| Monorepo, Docker Compose y Dockerfile de la API | Sebastián | feature/monorepo-base | Hecho |
| Migración inicial y endpoint de salud | Sebastián | feature/db-schema | Hecho |
| API publicada en Render con su base PostgreSQL | Sebastián | feature/render-deploy | Hecho |
| API de productos | Sebastián | feature/products | Hecho |
| Pantalla de productos (lista y alta) | Sebastián | feature/products-web | Hecho |
| Rechazar campos desconocidos en productos | Sebastián | fix/products-strict | Hecho |
| App Nuxt con Tailwind, Pinia, diseño base y menú | Mónica | feature/web-base | Hecho |
| Sitio publicado en Netlify | Mónica | feature/netlify-deploy | Hecho |
| API de categorías | Mónica | feature/categories-1 | Hecho |
| Pantalla de categorías | Mónica | feature/categories-2 | Hecho |
| Categorías sin repetirse y rechazo de campos desconocidos | Mónica | fix/categories-validaciones | Hecho |
| Datos de prueba | Mónica | feature/seeds | Hecho |

## Semana 2: movimientos, sesión y permisos

| Tarea | Responsable | Rama | Estado |
| --- | --- | --- | --- |
| API de movimientos con transacción y bloqueo del producto | Sebastián | feature/movements-api | Hecho |
| Login con token y contraseñas cifradas | Sebastián | feature/auth | Hecho |
| Mismo tiempo de respuesta con correo inexistente | Sebastián | fix/login-timing | Hecho |
| Pantalla de login | Sebastián | feature/login-web | Hecho |
| Rutas protegidas y permisos por rol | Sebastián | feature/protect-routes | Hecho |
| GitHub Actions: tipos, pruebas y build | Mónica | feature/ci | Hecho |
| Pantalla de entradas y salidas | Mónica | feature/movements-web | Hecho |
| Pantalla de kardex | Mónica | feature/kardex | Hecho |

## Semana 3: administración, reportes y entrega

| Tarea | Responsable | Rama | Estado |
| --- | --- | --- | --- |
| API de usuarios (alta, edición, activar y desactivar) | Sebastián | feature/users-api | Hecho |
| Pantalla de usuarios | Sebastián | feature/users-web | Hecho |
| Reporte de inventario con descarga en CSV | Sebastián | feature/inventory-report | Hecho |
| CSV seguro para Excel | Sebastián | (revisar nombre) | Hecho |
| Validaciones de la API: números grandes y comodines en la búsqueda | Sebastián | fix/api-validations | Hecho |
| Web en Docker con nginx | Sebastián | feature/web-docker | Hecho |
| README y guía de la API | Sebastián | docs/readme-api | Hecho |
| Alertas de stock bajo | Mónica | feature/alerts | Hecho |
| Editar y desactivar productos | Mónica | feature/products-edit | Hecho |
| Agotado en productos, aviso de búsqueda y página 404 | Mónica | fix/web-details | Hecho |
| Categorías sin repetirse por acentos | Mónica | fix/categories-acentos | Hecho |
| Guía de uso con capturas | Mónica | docs/uso | Hecho |
| Backlog | Mónica | docs/backlog | Hecho |
| Evidencias de pruebas | Mónica | docs/pruebas | Pendiente |

## Mejoras futuras

- Pruebas automáticas contra una base de datos real y pruebas del frontend.
- Que cada usuario pueda cambiar su propia contraseña y recuperarla.
- Paginación en las tablas largas.
- Buscar sin distinguir acentos (por ejemplo, que "lapiz" encuentre "Lápiz").
