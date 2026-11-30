import { pool } from '../../db.js'

export interface StockAlert {
  id: number
  sku: string
  name: string
  category_name: string
  stock: number
  min_stock: number
  missing: number
  level: 'agotado' | 'bajo'
}

export const LOW_STOCK_CONDITION = 'p.active = TRUE AND p.min_stock > 0 AND p.stock <= p.min_stock'

export async function findLowStock() {
  const { rows } = await pool.query<StockAlert>(
    `SELECT p.id, p.sku, p.name, c.name AS category_name, p.stock, p.min_stock,
            p.min_stock - p.stock AS missing,
            CASE WHEN p.stock = 0 THEN 'agotado' ELSE 'bajo' END AS level
     FROM products p
     JOIN categories c ON c.id = p.category_id
     WHERE ${LOW_STOCK_CONDITION}
     ORDER BY (p.stock = 0) DESC, p.stock::numeric / p.min_stock, p.name`,
  )
  return rows
}