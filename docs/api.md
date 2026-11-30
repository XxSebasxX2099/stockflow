# API de StockFlow

Todas las rutas empiezan con `/api`. Localmente la API está en `http://localhost:4000` y en producción en `https://stockflow-api-3k0g.onrender.com`.

## Formato de las respuestas

Si todo sale bien, la respuesta trae los datos dentro de `data`.

```json
{ "data": { "id": 8, "sku": "CAB-010", "name": "Cable USB-C 1 m" } }
```

Si algo sale mal, trae un `error` con un mensaje en español. Cuando el problema es de validación, también trae `details` con el campo y el motivo.

```json
{
  "error": {
    "message": "Datos inválidos",
    "details": [
      { "path": "type", "message": "El tipo debe ser entrada o salida" },
      { "path": "quantity", "message": "La cantidad debe ser mayor a 0" }
    ]
  }
}
```

| Código | Cuándo pasa |
|---|---|
| 400 | Los datos no son válidos, falta un campo, sobra un campo o un número está fuera de rango |
| 401 | No hay sesión o el token ya expiró |
| 403 | El usuario no tiene permiso o está desactivado |
| 404 | El registro o la ruta no existe |
| 409 | Choca con algo que ya existe, como un SKU repetido, o no hay stock suficiente |
| 500 | Error inesperado del servidor |

## Sesión

Para usar casi todas las rutas primero se inicia sesión. El token que regresa se manda en cada petición en el header `Authorization`.

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

El token dura 8 horas. Si un usuario se desactiva, ya no puede iniciar sesión ni registrar movimientos, y `/auth/me` responde 401, así que la web lo saca en cuanto revisa su sesión.

### POST /auth/login

Público.

```json
{ "email": "admin@stockflow.test", "password": "admin12345" }
```

Respuesta 200

```json
{
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 1,
      "name": "Administrador",
      "email": "admin@stockflow.test",
      "role": "admin",
      "active": true,
      "created_at": "2026-11-24T16:54:15.205Z"
    }
  }
}
```

Si el correo o la contraseña están mal responde 401 con `Correo o contraseña incorrectos`. El mensaje es el mismo en los dos casos para no revelar qué correos existen.

### GET /auth/me

Con sesión. Regresa el usuario del token, con los mismos campos que `user` en el login.

## Revisión

### GET /health

Público. Sirve para despertar la API en Render y para saber si está encendida.

```json
{ "status": "ok", "service": "stockflow-api", "timestamp": "2026-11-26T06:17:41.138Z" }
```

### GET /health/db

Público. Responde 200 si hay conexión con PostgreSQL y 503 si no.

## Productos

### GET /products

Con sesión. Filtros opcionales por query.

| Filtro | Ejemplo | Qué hace |
|---|---|---|
| search | `?search=cable` | Busca en el nombre y el SKU. El `%` y el `_` se buscan como letras normales |
| category_id | `?category_id=4` | Solo los de esa categoría |
| active | `?active=true` | Solo activos o solo inactivos |

```json
{
  "data": [
    {
      "id": 8,
      "sku": "CAB-010",
      "name": "Cable USB-C 1 m",
      "description": "",
      "category_id": 4,
      "category_name": "Electrónica",
      "stock": 32,
      "min_stock": 10,
      "active": true,
      "created_at": "2026-11-24T16:54:15.205Z",
      "updated_at": "2026-11-24T16:54:15.205Z"
    }
  ]
}
```

### GET /products/:id

Con sesión. Regresa un solo producto o 404.

### POST /products

Solo admin. El stock siempre empieza en 0.

```json
{
  "sku": "LAP-002",
  "name": "Lápiz 2B",
  "description": "Caja con 12 piezas",
  "category_id": 1,
  "min_stock": 10
}
```

| Campo | Regla |
|---|---|
| sku | De 2 a 40 caracteres, se guarda en mayúsculas y no se puede repetir |
| name | De 2 a 150 caracteres |
| description | Opcional, hasta 500 caracteres |
| category_id | Debe existir |
| min_stock | Opcional, de 0 a 100000 |

Responde 201 con el producto creado, o 409 si el SKU ya existe.

### PATCH /products/:id

Solo admin. Se manda solo lo que cambia. El stock no se puede editar aquí.

```json
{ "min_stock": 15 }
```

Para desactivar un producto se manda `{ "active": false }` y para activarlo otra vez `{ "active": true }`. Un producto inactivo no aparece en entradas y salidas, ni en alertas, ni en el reporte.

## Categorías

### GET /categories

Con sesión. Acepta `?search=` para buscar por nombre. Cada categoría trae cuántos productos tiene.

```json
{
  "data": [
    {
      "id": 4,
      "name": "Electrónica",
      "description": "Cables y accesorios",
      "created_at": "2026-11-24T16:54:15.205Z",
      "product_count": 1
    }
  ]
}
```

### GET /categories/:id

Con sesión. Regresa una categoría o 404.

### POST /categories y PATCH /categories/:id

Solo admin.

```json
{ "name": "Oficina", "description": "Material de oficina" }
```

El nombre va de 2 a 80 caracteres y no se puede repetir aunque cambien las mayúsculas o los acentos. Si ya existe Electrónica, crear electronica o ELECTRONICA responde 409. La ñ sí cuenta como letra distinta. La descripción es opcional, hasta 255 caracteres.

## Movimientos

### GET /movements

Con sesión. Es el kardex. Cada movimiento trae `balance`, que es la existencia del producto justo después de ese movimiento. Vienen del más reciente al más antiguo.

| Filtro | Ejemplo | Qué hace |
|---|---|---|
| product_id | `?product_id=1` | Solo los de ese producto |
| type | `?type=salida` | Solo entradas o solo salidas |
| limit | `?limit=20` | Cuántos regresa, de 1 a 200, por defecto 50 |

```json
{
  "data": [
    {
      "id": 2,
      "product_id": 1,
      "product_sku": "LAP-001",
      "product_name": "Lápiz HB",
      "user_id": 2,
      "user_name": "Almacenista",
      "type": "salida",
      "quantity": 12,
      "note": "Salida de demostración",
      "created_at": "2026-11-24T16:54:15.205Z",
      "balance": 48
    }
  ]
}
```

### POST /movements

Con sesión, cualquier rol. El movimiento queda a nombre del usuario del token. Responde 201 con el movimiento ya con su `balance`.

```json
{ "product_id": 1, "type": "salida", "quantity": 5, "note": "Pedido 123" }
```

| Campo | Regla |
|---|---|
| product_id | Debe existir y estar activo |
| type | `entrada` o `salida` |
| quantity | Entero de 1 a 100000 |
| note | Opcional, hasta 255 caracteres |

El movimiento y el cambio de stock se guardan en una sola transacción, y el producto se bloquea mientras tanto para que dos salidas al mismo tiempo no dejen el stock negativo. Si no alcanza, responde 409 con `Stock insuficiente, solo hay 48 disponibles`.

## Alertas

### GET /alerts

Con sesión. Lista los productos activos con mínimo mayor a 0 y existencia menor o igual al mínimo. `missing` es cuántas piezas faltan para llegar al mínimo.

```json
{
  "data": [
    {
      "id": 5,
      "sku": "DET-005",
      "name": "Detergente 5 kg",
      "category_name": "Limpieza",
      "stock": 0,
      "min_stock": 4,
      "missing": 4,
      "level": "agotado"
    }
  ]
}
```

`level` es `agotado` si la existencia es 0 y `bajo` en los demás casos.

## Reporte

### GET /reports/inventory

Con sesión. Acepta `?category_id=` para ver una sola categoría. Solo cuenta productos activos, y usa la misma regla que las alertas, entonces `low_stock` más `out_of_stock` da lo mismo que el total de `/alerts`.

```json
{
  "data": {
    "generated_at": "2026-11-26T06:17:41.138Z",
    "summary": { "products": 2, "units": 29, "low_stock": 0, "out_of_stock": 0 },
    "categories": [
      {
        "category_id": 3,
        "category_name": "Herramientas",
        "products": 2,
        "units": 29,
        "low_stock": 0,
        "out_of_stock": 0
      }
    ],
    "products": [
      {
        "id": 7,
        "sku": "DES-002",
        "name": "Desarmador Phillips",
        "category_id": 3,
        "category_name": "Herramientas",
        "stock": 20,
        "min_stock": 5,
        "status": "ok"
      }
    ]
  }
}
```

`status` puede ser `agotado`, `bajo` u `ok`.

## Usuarios

Todas las rutas de usuarios son solo para admin.

### GET /users

Lista los usuarios, primero los activos. Nunca regresa la contraseña.

### POST /users

```json
{
  "name": "Juan Pérez",
  "email": "juan@stockflow.test",
  "password": "una-contraseña-segura",
  "role": "almacenista"
}
```

| Campo | Regla |
|---|---|
| name | De 2 a 120 caracteres |
| email | Correo válido, se guarda en minúsculas y no se puede repetir |
| password | De 8 a 72 caracteres. Se guarda cifrada con bcrypt |
| role | `admin` o `almacenista` |

### PATCH /users/:id

Se manda solo lo que cambia: `name`, `role`, `active` o `password`. El correo no se puede cambiar. Un admin no se puede desactivar a sí mismo ni quitarse el rol, para que el sistema nunca se quede sin administrador.
