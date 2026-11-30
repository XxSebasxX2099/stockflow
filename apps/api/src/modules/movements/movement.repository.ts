import type { PoolClient } from 'pg'
import { pool } from '../../db.js'
import type { CreateMovementInput, ListMovementsFilters } from './movement.schema.js'

export interface Movement {
  id: number
  product_id: number
  product_sku: string
  product_name: string
  user_id: number
  user_name: string
  type: 'entrada' | 'salida'
  quantity: number
  balance: number
  note: string
  created_at: string
}

interface LockedProduct {
  id: number
  stock: number
  active: boolean
}

const kardexQuery = `
  SELECT m.id, m.product_id, p.sku AS product_sku, p.name AS product_name,
         m.user_id, u.name AS user_name, m.type, m.quantity, m.note, m.created_at,
         SUM(CASE WHEN m.type = 'entrada' THEN m.quantity ELSE -m.quantity END)
           OVER (PARTITION BY m.product_id ORDER BY m.created_at, m.id)::int AS balance
  FROM stock_movements m
  JOIN products p ON p.id = m.product_id
  JOIN users u ON u.id = m.user_id
`

export async function findAll(filters: ListMovementsFilters) {
  const conditions: string[] = []
  const values: unknown[] = []

  if (filters.product_id) {
    values.push(filters.product_id)
    conditions.push(`k.product_id = $${values.length}`)
  }
  if (filters.type) {
    values.push(filters.type)
    conditions.push(`k.type = $${values.length}`)
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  values.push(filters.limit)

  const { rows } = await pool.query<Movement>(
    `SELECT * FROM (${kardexQuery}) k ${where}
     ORDER BY k.created_at DESC, k.id DESC
     LIMIT $${values.length}`,
    values,
  )
  return rows
}

export async function findById(id: number) {
  const { rows } = await pool.query<Movement>(`SELECT * FROM (${kardexQuery}) k WHERE k.id = $1`, [id])
  return rows[0] ?? null
}

export async function isActiveUser(client: PoolClient, id: number) {
  const { rowCount } = await client.query('SELECT 1 FROM users WHERE id = $1 AND active', [id])
  return (rowCount ?? 0) > 0
}

export async function lockProduct(client: PoolClient, id: number) {
  const { rows } = await client.query<LockedProduct>(
    'SELECT id, stock, active FROM products WHERE id = $1 FOR UPDATE',
    [id],
  )
  return rows[0] ?? null
}

export async function updateStock(client: PoolClient, productId: number, stock: number) {
  await client.query('UPDATE products SET stock = $1, updated_at = NOW() WHERE id = $2', [stock, productId])
}

export async function insert(client: PoolClient, data: CreateMovementInput, userId: number) {
  const { rows } = await client.query<{ id: number }>(
    `INSERT INTO stock_movements (product_id, user_id, type, quantity, note)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [data.product_id, userId, data.type, data.quantity, data.note],
  )
  return rows[0].id
}
