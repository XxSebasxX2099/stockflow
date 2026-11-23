import { z } from 'zod'
import { rejectUnknownFields } from '../../shared/validation.js'

export const loginSchema = z.strictObject(
  {
    email: z.string().trim().toLowerCase().pipe(z.email('El correo no es válido')),
    password: z.string().min(1, 'Escribe tu contraseña').max(100),
  },
  { error: rejectUnknownFields },
)

export type LoginInput = z.infer<typeof loginSchema>
