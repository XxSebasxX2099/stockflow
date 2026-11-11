import { readdir, readFile } from 'node:fs/promises'
import { pool } from '../db.js'

const migrationsDir = new URL('../../../../database/migrations/', import.meta.url)

async function migrate() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name VARCHAR(255) PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `)

  const files = (await readdir(migrationsDir)).filter((file) => file.endsWith('.sql')).sort()
  const { rows } = await pool.query<{ name: string }>('SELECT name FROM schema_migrations')
  const applied = new Set(rows.map((row) => row.name))

  for (const file of files) {
    if (applied.has(file)) continue

    const sql = await readFile(new URL(file, migrationsDir), 'utf-8')
    const client = await pool.connect()
    try {
      await client.query('BEGIN')
      await client.query(sql)
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file])
      await client.query('COMMIT')
      console.log(`Migración aplicada: ${file}`)
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally {
      client.release()
    }
  }

  console.log('Base de datos al día')
}

try {
  await migrate()
} catch (error) {
  console.error('Error al aplicar migraciones:', error)
  process.exitCode = 1
} finally {
  await pool.end()
}
