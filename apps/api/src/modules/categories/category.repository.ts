import { pool } from '../../db.js'
import { likePattern } from '../../shared/validation.js'
import type {
  CreateCategoryInput,
  ListCategoriesFilters,
  UpdateCategoryInput,
} from './category.schema.js'

export interface Category {
  id: number
  name: string
  description: string
  product_count: number
  created_at: string
}

const baseQuery = `
  SELECT c.id, c.name, c.description, c.created_at, COUNT(p.id)::int AS product_count
  FROM categories c
  LEFT JOIN products p ON p.category_id = c.id
`

export async function findAll(filters: ListCategoriesFilters) {
  const values: unknown[] = []
  let where = ''

  if (filters.search) {
    values.push(likePattern(filters.search))
    where = `WHERE c.name ILIKE $${values.length}`
  }

  const { rows } = await pool.query<Category>(
    `${baseQuery} ${where} GROUP BY c.id ORDER BY c.name`,
    values,
  )
  return rows
}

export async function findById(id: number) {
  const { rows } = await pool.query<Category>(`${baseQuery} WHERE c.id = $1 GROUP BY c.id`, [id])
  return rows[0] ?? null
}

export async function create(data: CreateCategoryInput) {
  const { rows } = await pool.query<{ id: number }>(
    `INSERT INTO categories (name, description)
     VALUES ($1, $2)
     RETURNING id`,
    [data.name, data.description],
  )
  return rows[0].id
}

export async function update(id: number, data: UpdateCategoryInput) {
  const fields = Object.entries(data)
  const sets = fields.map(([column], index) => `${column} = $${index + 1}`)
  const values = fields.map(([, value]) => value)

  const result = await pool.query(
    `UPDATE categories SET ${sets.join(', ')} WHERE id = $${fields.length + 1}`,
    [...values, id],
  )
  return (result.rowCount ?? 0) > 0
}