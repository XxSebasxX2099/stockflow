import 'dotenv/config'
import { z } from 'zod'

const envSchema = z.object({
  NODE_ENV: z.string().default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  DATABASE_URL: z.string().optional(),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET debe tener al menos 32 caracteres').optional(),
  JWT_EXPIRES_IN: z.string().default('8h'),
})

const parsed = envSchema.parse(process.env)

if (parsed.NODE_ENV === 'production' && !parsed.JWT_SECRET) {
  throw new Error('Falta la variable JWT_SECRET en producción')
}

export const env = {
  ...parsed,
  JWT_SECRET: parsed.JWT_SECRET ?? 'clave-de-desarrollo-local-no-usar-en-produccion',
}
