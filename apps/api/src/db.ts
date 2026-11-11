import { Pool } from 'pg'
import { env } from './config/env.js'

if (!env.DATABASE_URL) {
  console.warn('DATABASE_URL no está configurada, revisa el archivo .env')
}

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: 5,
  connectionTimeoutMillis: 10000,
  idleTimeoutMillis: 30000,
})
