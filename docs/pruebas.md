# Pruebas de StockFlow

El proyecto se probó de cuatro maneras: pruebas automáticas, pruebas de integración manuales contra la base real, pruebas en pantalla y una revisión en producción.

## Pruebas automáticas

Se corren con `npm test` (Vitest y Supertest). Son 53 pruebas que revisan validaciones, permisos por rol, errores de inicio de sesión y respuestas de error. No necesitan base de datos. GitHub Actions las corre en cada pull request, junto con la revisión de tipos, la compilación de la API y la generación del sitio.

![GitHub Actions en verde](img/ci.png)

## Pruebas de integración manuales

Se hicieron contra la API y la base de datos reales, levantadas con Docker, usando los datos de prueba.

| Área | Prueba | Resultado esperado | Resultado |
| --- | --- | --- | --- |
| Movimientos | Entrada de 5 piezas a un producto | La existencia sube y el movimiento trae su saldo | Correcto |
| Movimientos | Salida mayor a la existencia | 409 con "Stock insuficiente" y la existencia no cambia | Correcto |
| Movimientos | 8 salidas de 1 pieza al mismo tiempo sobre un producto con existencia 3 | 3 respuestas 201, 5 respuestas 409 y existencia final 0 | Correcto |
| Movimientos | Producto inactivo o inexistente | La API lo rechaza | Correcto |
| Movimientos | Cantidad 0, negativa o con decimales | 400 | Correcto |
| Kardex | Historial de un producto con filtros | Del más reciente al más antiguo, con el saldo de cada movimiento | Correcto |
| Validaciones | Campo que no existe en el cuerpo | 400 con "Campo no permitido" | Correcto |
| Validaciones | Id enorme y stock mínimo de 3000 millones | 400 y no 500 | Correcto |
| Búsqueda | Buscar `%` y `_` | No devuelve todos los registros | Correcto |
| Sesión | Inicio de sesión correcto | Token y datos del usuario, sin la contraseña | Correcto |
| Sesión | Correo inexistente y contraseña incorrecta | 401 con el mismo mensaje y tiempos parecidos | Correcto |
| Sesión | Sin token o con token falso | 401 | Correcto |
| Permisos | El almacenista intenta crear o editar productos o categorías | 403 | Correcto |
| Usuarios | Crear un usuario con un correo repetido en otras mayúsculas | 409 | Correcto |
| Usuarios | Desactivar a un usuario | No puede iniciar sesión, su token deja de servir y no registra movimientos | Correcto |
| Usuarios | Un administrador intenta desactivarse o quitarse el rol | La API lo rechaza | Correcto |
| Categorías | Nombre repetido con otras mayúsculas | 409 | Correcto |
| Alertas y reporte | Agotados más stock bajo del reporte contra el total de alertas | Los números coinciden | Correcto |
| Base de datos | Migraciones aplicadas sobre una base que ya tenía datos | Se aplican sin perder datos | Correcto |
| Docker | Levantar todo desde cero siguiendo el README | Base, API y web funcionando | Correcto |

## Pruebas en pantalla

- Los formularios avisan antes de enviar cuando falta un dato o un número no es válido.
- Los buscadores filtran mientras se escribe y muestran un aviso mientras buscan.
- El administrador ve los botones de crear y editar y la sección Usuarios; el almacenista no, y si escribe `/users` en la dirección vuelve al inicio.
- Una dirección que no existe muestra la página 404.
- Si la API está apagada, las pantallas muestran un mensaje claro con un botón para intentar de nuevo.
- Las tablas hacen scroll en pantallas angostas sin romper la página.

## Producción

Revisión del sitio publicado en Netlify con la API en Render.

| Prueba | Resultado |
| --- | --- |
| La API responde en `/api/health` y `/api/health/db` | Correcto |
| Sin sesión el sitio manda al inicio de sesión | Correcto |
| Inicio de sesión del administrador | Correcto |
| Crear una categoría y un producto | Correcto |
| Registrar una entrada y una salida, y ver el kardex | Correcto |
| El almacenista no ve los botones de crear ni la sección Usuarios | Correcto |
| Sin errores de CORS en la consola del navegador | Correcto |

## Cómo repetirlas

```bash
docker compose up -d --build
npm install
npm run db:seed
npm test
```
