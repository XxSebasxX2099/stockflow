import { pool } from '../../db.js'
import { LOW_STOCK_CONDITION } from '../alerts/alert.repository.js'
import type { InventoryReportFilters } from './report.schema.js'

export type StockStatus = 'agotado' | 'bajo' | 'ok'

export interface InventoryRow {
  id: number
  sku: string
  name: string
  category_id: number
  category_name: string
  stock: number
  min_stock: number
  status: StockStatus
}

export async function findActiveProducts(filters: InventoryReportFilters) {
  const values: unknown[] = []
  let categoryFilter = ''

  if (filters.category_id) {
    values.push(filters.category_id)
    categoryFilter = `AND p.category_id = $${values.length}`
  }

  const { rows } = await pool.query<InventoryRow>(
    `SELECT p.id, p.sku, p.name, p.category_id, c.name AS category_name, p.stock, p.min_stock,
            CASE
              WHEN ${LOW_STOCK_CONDITION} AND p.stock = 0 THEN 'agotado'
              WHEN ${LOW_STOCK_CONDITION} THEN 'bajo'
              ELSE 'ok'
            END AS status
     FROM products p
     JOIN categories c ON c.id = p.category_id
     WHERE p.active ${categoryFilter}
     ORDER BY c.name, p.name`,
    values,
  )
  return rows
}

export async function categoryExists(id: number) {
  const { rowCount } = await pool.query('SELECT 1 FROM categories WHERE id = $1', [id])
  return (rowCount ?? 0) > 0
}
