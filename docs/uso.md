# Guía de uso

StockFlow sirve para llevar el inventario de un almacén: qué productos hay, cuántas piezas quedan, qué entró, qué salió y qué hay que reponer. Esta guía explica cada pantalla.

Sitio publicado: https://stockflow-ug.netlify.app. La primera vez que se entra puede tardar cerca de un minuto, porque el servidor gratuito se duerme cuando no se usa.

## Quién puede hacer qué

| Acción | Administrador | Almacenista |
| --- | --- | --- |
| Ver productos, categorías, kardex, alertas y reporte | Sí | Sí |
| Registrar entradas y salidas | Sí | Sí |
| Crear y editar productos y categorías | Sí | No |
| Activar y desactivar productos | Sí | No |
| Administrar usuarios | Sí | No |

## Iniciar sesión

1. Abre el sitio. Si no has entrado, te manda a la pantalla de inicio de sesión.
2. Escribe tu correo y tu contraseña y presiona el botón para entrar.
3. Si el servidor estaba dormido, aparece un aviso de que se está despertando. Espera unos segundos.
4. La sesión dura 8 horas. Si termina, el sitio te avisa y te pide entrar otra vez.

![Pantalla de inicio de sesión](img/login.png)

## Inicio

Muestra las tareas más comunes: registrar una entrada o salida, consultar el kardex, ver las alertas y revisar el catálogo. Cada una lleva a su pantalla.

![Pantalla de inicio](img/inicio.png)

## Productos

Es el catálogo. La tabla muestra el SKU, el nombre, la categoría, la existencia, el mínimo y el estado de cada producto.

- **Buscar:** escribe parte del nombre o del SKU y la tabla se filtra mientras escribes.
- **Nuevo producto (administrador):** pide SKU, nombre, categoría, stock mínimo y una descripción opcional. La existencia siempre empieza en 0 y solo cambia con entradas y salidas.
- **Editar (administrador):** permite cambiar nombre, descripción, categoría y mínimo. El SKU no se puede cambiar.
- **Desactivar o activar (administrador):** un producto desactivado deja de aparecer en entradas y salidas y en alertas, pero conserva su historial.

![Tabla de productos](img/productos.png)

## Categorías

Sirven para agrupar los productos. La tabla muestra cuántos productos tiene cada categoría.

- **Buscar:** por nombre.
- **Nueva categoría y Editar (administrador):** nombre y descripción opcional. No se pueden repetir nombres, aunque cambien las mayúsculas o los acentos.

![Pantalla de categorías](img/categorias.png)

## Entradas y salidas

Aquí se registra la mercancía que llega y la que sale.

1. Elige el producto (solo aparecen los activos, con su existencia actual).
2. Elige si es una entrada o una salida.
3. Escribe la cantidad, un número entero entre 1 y 100000.
4. Si quieres, agrega una nota, por ejemplo "compra a proveedor".
5. Presiona el botón para registrar. El movimiento queda a nombre de quien tiene la sesión iniciada.

Al terminar aparece la existencia nueva y un enlace al kardex del producto. Si la salida es mayor a lo que hay, el sistema no la registra y avisa cuántas piezas quedan.

![Entradas y salidas](img/movimientos.png)

## Kardex

Es el historial de movimientos de un producto, del más reciente al más antiguo.

- Elige un producto, o **Todos los productos** para ver el historial general.
- Filtra por **Solo entradas** o **Solo salidas**.
- Cada fila muestra la fecha, el tipo, la cantidad, el usuario, la nota y el **saldo**: la existencia del producto justo después de ese movimiento.
- Se muestran los últimos 50 movimientos.

![Kardex](img/kardex.png)

## Alertas

Lista los productos que necesitan reponerse: los que tienen un mínimo definido y su existencia es igual o menor a ese mínimo. Los que están en cero salen como **Agotado** y el resto como **Stock bajo**, con cuántas piezas faltan para llegar al mínimo. El botón **Actualizar** vuelve a consultar, y **Ver kardex** abre el historial del producto.

![Alertas](img/alertas.png)

## Reporte de inventario

Resume el estado del almacén.

- Arriba hay cuatro tarjetas: productos activos, unidades totales, productos con stock bajo y productos agotados.
- Abajo hay una tabla por categoría y otra con cada producto, su existencia, su mínimo y su estado.
- El filtro de categoría limita el reporte a una sola.
- **Descargar CSV** genera un archivo que se abre en Excel, con la fecha del día en el nombre.

El reporte solo cuenta productos activos.

![Reporte de inventario](img/reporte.png)

## Usuarios (solo administrador)

En el menú, sección **Administración**.

- La tabla muestra nombre, correo, rol y si la cuenta está activa.
- **Nuevo usuario:** nombre, correo, contraseña de 8 a 72 caracteres y rol (administrador o almacenista).
- **Editar:** cambia nombre, rol y, si se quiere, la contraseña. El correo no se puede cambiar.
- **Desactivar o activar:** una cuenta desactivada no puede iniciar sesión ni registrar movimientos.
- Un administrador no puede desactivarse a sí mismo ni quitarse su propio rol, para que siempre haya al menos uno.

![Pantalla de usuarios](img/usuarios.png)

## Cerrar sesión

El botón está abajo del menú lateral, junto al nombre y el rol de la cuenta.

## Qué significa cada estado de un producto

| Estado | Cuándo aparece |
| --- | --- |
| Disponible | Tiene existencia y está por encima de su mínimo |
| Stock bajo | Tiene un mínimo mayor a 0 y su existencia es igual o menor al mínimo |
| Agotado | Su existencia es 0 |
| Inactivo | Fue desactivado por un administrador |

## Recorrido sugerido para una demostración

1. Entrar como administrador.
2. En **Categorías**, crear una categoría nueva.
3. En **Productos**, dar de alta un producto en esa categoría, con un mínimo de 5. Aparece como agotado, porque empieza en 0.
4. En **Entradas y salidas**, registrar una entrada de 20 piezas.
5. Registrar una salida de 18 piezas. El producto queda en 2, por debajo de su mínimo.
6. Intentar una salida de 50 piezas y ver el aviso de existencia insuficiente.
7. En **Alertas**, ver el producto con stock bajo.
8. En **Kardex**, ver los movimientos con sus saldos.
9. En **Reporte de inventario**, ver las tarjetas y descargar el CSV.
10. Entrar como almacenista y comprobar que no puede crear productos ni ver Usuarios.

## Problemas comunes

| Qué pasa | Qué hacer |
| --- | --- |
| El inicio de sesión tarda | El servidor gratuito se estaba despertando. Espera unos segundos |
| "Tu sesión terminó" | La sesión dura 8 horas. Vuelve a entrar |
| "Stock insuficiente" | La salida es mayor a la existencia. Revisa la cantidad |
| No veo el botón Nuevo producto | Solo los administradores pueden crear y editar |
| Un producto no aparece en entradas y salidas | Está desactivado |
