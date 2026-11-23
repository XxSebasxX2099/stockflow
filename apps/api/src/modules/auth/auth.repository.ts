import { pool } from '../../db.js'
import type { Role } from './auth.token.js'

export interface User {
  id: number
  name: string
  email: string
  role: Role
  active: boolean
  created_at: string
}

interface UserWithPassword extends User {
  password_hash: string
}

export async function findByEmail(email: string) {
  const { rows } = await pool.query<UserWithPassword>(
    'SELECT id, name, email, role, active, created_at, password_hash FROM users WHERE LOWER(email) = LOWER($1)',
    [email],
  )
  return rows[0] ?? null
}

export async function findById(id: number) {
  const { rows } = await pool.query<User>(
    'SELECT id, name, email, role, active, created_at FROM users WHERE id = $1',
    [id],
  )
  return rows[0] ?? null
}
