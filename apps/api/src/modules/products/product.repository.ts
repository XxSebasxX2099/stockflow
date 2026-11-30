import { pool } from '../../db.js'
import { likePattern } from '../../shared/validation.js'
import type { CreateProductInput, ListProductsFilters, UpdateProductInput } from './product.schema.js'

export interface Product {
  id: number
  sku: string
  name: string
  description: string
  category_id: number
  category_name: string
  stock: number
  min_stock: number
  active: boolean
  created_at: string
  updated_at: string
}

const baseQuery = `
  SELECT p.id, p.sku, p.name, p.description, p.category_id, c.name AS category_name,
         p.stock, p.min_stock, p.active, p.created_at, p.updated_at
  FROM products p
  JOIN categories c ON c.id = p.category_id
`

export async function findAll(filters: ListProductsFilters) {
  const conditions: string[] = []
  const values: unknown[] = []

  if (filters.search) {
    values.push(likePattern(filters.search))
    conditions.push(`(p.name ILIKE $${values.length} OR p.sku ILIKE $${values.length})`)
  }
  if (filters.category_id) {
    values.push(filters.category_id)
    conditions.push(`p.category_id = $${values.length}`)
  }
  if (filters.active !== undefined) {
    values.push(filters.active)
    conditions.push(`p.active = $${values.length}`)
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  const { rows } = await pool.query<Product>(`${baseQuery} ${where} ORDER BY p.name`, values)
  return rows
}

export async function findById(id: number) {
  const { rows } = await pool.query<Product>(`${baseQuery} WHERE p.id = $1`, [id])
  return rows[0] ?? null
}

export async function create(data: CreateProductInput) {
  const { rows } = await pool.query<{ id: number }>(
    `INSERT INTO products (sku, name, description, category_id, min_stock)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [data.sku, data.name, data.description, data.category_id, data.min_stock],
  )
  return rows[0].id
}

export async function update(id: number, data: UpdateProductInput) {
  const fields = Object.entries(data)
  const sets = fields.map(([column], index) => `${column} = $${index + 1}`)
  const values = fields.map(([, value]) => value)

  const result = await pool.query(
    `UPDATE products SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${fields.length + 1}`,
    [...values, id],
  )
  return (result.rowCount ?? 0) > 0
}
