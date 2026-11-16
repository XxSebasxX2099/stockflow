import { pool } from '../db.js'

// Usuarios de prueba. La contraseña es un marcador: no sirve para iniciar sesión.
// Cuando exista el login, aquí se pondrá el hash real.
const PLACEHOLDER_HASH = 'sin-contrasena-definida'

const users = [
  { name: 'Administrador', email: 'admin@stockflow.test', role: 'admin' },
  { name: 'Almacenista', email: 'almacen@stockflow.test', role: 'almacenista' },
]

const categories = [
  { name: 'Papelería', description: 'Material de oficina y escolar' },
  { name: 'Limpieza', description: 'Artículos de limpieza' },
  { name: 'Herramientas', description: 'Herramienta manual' },
  { name: 'Electrónica', description: 'Cables y accesorios' },
]

// El stock de cada producto es entrada - salida, igual que lo calcularía el kardex.
const products = [
  { sku: 'LAP-001', name: 'Lápiz HB', description: 'Caja con 12 piezas', category: 'Papelería', min_stock: 10, entrada: 60, salida: 12, active: true },
  { sku: 'CUA-014', name: 'Cuaderno profesional', description: '100 hojas, cuadro chico', category: 'Papelería', min_stock: 15, entrada: 20, salida: 14, active: true },
  { sku: 'PLU-003', name: 'Plumón para pizarrón', description: 'Color negro', category: 'Papelería', min_stock: 10, entrada: 30, salida: 0, active: false },
  { sku: 'CLO-001', name: 'Cloro 1 L', description: '', category: 'Limpieza', min_stock: 8, entrada: 30, salida: 8, active: true },
  { sku: 'DET-005', name: 'Detergente 5 kg', description: '', category: 'Limpieza', min_stock: 4, entrada: 10, salida: 10, active: true },
  { sku: 'MAR-016', name: 'Martillo 16 oz', description: 'Mango de fibra de vidrio', category: 'Herramientas', min_stock: 3, entrada: 12, salida: 3, active: true },
  { sku: 'DES-002', name: 'Desarmador Phillips', description: 'Punta #2', category: 'Herramientas', min_stock: 5, entrada: 25, salida: 5, active: true },
  { sku: 'CAB-010', name: 'Cable USB-C 1 m', description: '', category: 'Electrónica', min_stock: 6, entrada: 15, salida: 12, active: true },
]

async function seed() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Los datos de prueba no se cargan en producción')
  }

  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    for (const category of categories) {
      await client.query(
        'INSERT INTO categories (name, description) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [category.name, category.description],
      )
    }

    const userIds = new Map<string, number>()
    for (const user of users) {
      await client.query(
        'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING',
        [user.name, user.email, PLACEHOLDER_HASH, user.role],
      )
      const { rows } = await client.query<{ id: number }>('SELECT id FROM users WHERE email = $1', [user.email])
      userIds.set(user.role, rows[0].id)
    }

    const adminId = userIds.get('admin')
    const warehouseId = userIds.get('almacenista')

    let created = 0
    for (const product of products) {
      const { rows } = await client.query<{ id: number }>(
        `INSERT INTO products (sku, name, description, category_id, stock, min_stock, active)
         VALUES ($1, $2, $3, (SELECT id FROM categories WHERE LOWER(name) = LOWER($4)), $5, $6, $7)
         ON CONFLICT DO NOTHING
         RETURNING id`,
        [
          product.sku,
          product.name,
          product.description,
          product.category,
          product.entrada - product.salida,
          product.min_stock,
          product.active,
        ],
      )

      const productId = rows[0]?.id
      if (!productId) continue
      created += 1

      await client.query(
        `INSERT INTO stock_movements (product_id, user_id, type, quantity, note)
         VALUES ($1, $2, 'entrada', $3, 'Inventario inicial')`,
        [productId, adminId, product.entrada],
      )

      if (product.salida > 0) {
        await client.query(
          `INSERT INTO stock_movements (product_id, user_id, type, quantity, note)
           VALUES ($1, $2, 'salida', $3, 'Salida de demostración')`,
          [productId, warehouseId, product.salida],
        )
      }
    }

    await client.query('COMMIT')
    console.log(`Datos de prueba cargados: ${created} productos nuevos`)
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

try {
  await seed()
} catch (error) {
  console.error('Error al cargar los datos de prueba:', error)
  process.exitCode = 1
} finally {
  await pool.end()
}