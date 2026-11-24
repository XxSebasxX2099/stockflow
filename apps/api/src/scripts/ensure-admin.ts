import { pool } from '../db.js'
import { hashPassword } from '../modules/auth/auth.password.js'

async function ensureAdmin() {
  const name = process.env.ADMIN_NAME?.trim() || 'Administrador'
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD

  if (!email || !password) {
    console.log('ADMIN_EMAIL o ADMIN_PASSWORD no están configurados, no se crea el administrador')
    return
  }
  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD debe tener al menos 8 caracteres')
  }

  const { rowCount } = await pool.query('SELECT 1 FROM users WHERE LOWER(email) = $1', [email])
  if ((rowCount ?? 0) > 0) {
    console.log(`El administrador ${email} ya existe`)
    return
  }
  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('ADMIN_PASSWORD no puede pasar de 72 caracteres')
  }

  await pool.query(
    `INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, 'admin')`,
    [name, email, await hashPassword(password)],
  )
  console.log(`Administrador creado: ${email}`)
}

try {
  await ensureAdmin()
} catch (error) {
  console.error('Error al crear el administrador:', error)
  process.exitCode = 1
} finally {
  await pool.end()
}
