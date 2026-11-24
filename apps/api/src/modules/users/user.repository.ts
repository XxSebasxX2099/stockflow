import { pool } from '../../db.js'
import type { User } from '../auth/auth.repository.js'
import type { CreateUserInput, UpdateUserInput } from './user.schema.js'

const columns = 'id, name, email, role, active, created_at'

export async function findAll() {
  const { rows } = await pool.query<User>(`SELECT ${columns} FROM users ORDER BY active DESC, name`)
  return rows
}

export async function findById(id: number) {
  const { rows } = await pool.query<User>(`SELECT ${columns} FROM users WHERE id = $1`, [id])
  return rows[0] ?? null
}

export async function create(data: CreateUserInput, passwordHash: string) {
  const { rows } = await pool.query<{ id: number }>(
    'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id',
    [data.name, data.email, passwordHash, data.role],
  )
  return rows[0].id
}

export async function update(id: number, data: Omit<UpdateUserInput, 'password'>, passwordHash?: string) {
  const fields: string[] = []
  const values: unknown[] = []

  for (const [key, value] of Object.entries(data)) {
    values.push(value)
    fields.push(`${key} = $${values.length}`)
  }
  if (passwordHash) {
    values.push(passwordHash)
    fields.push(`password_hash = $${values.length}`)
  }

  values.push(id)
  const { rowCount } = await pool.query(
    `UPDATE users SET ${fields.join(', ')} WHERE id = $${values.length}`,
    values,
  )
  return (rowCount ?? 0) > 0
}
