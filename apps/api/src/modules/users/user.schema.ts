import { z } from 'zod'
import { roles } from '../auth/auth.token.js'
import { idParam, rejectUnknownFields } from '../../shared/validation.js'

export const userIdSchema = idParam('El usuario no es válido')

const roleSchema = z.enum(roles, { error: 'El rol debe ser admin o almacenista' })
const passwordSchema = z
  .string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, {
    message: 'La contraseña no puede pasar de 72 caracteres',
  })

export const createUserSchema = z.strictObject(
  {
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().toLowerCase().pipe(z.email('El correo no es válido')),
    password: passwordSchema,
    role: roleSchema,
  },
  { error: rejectUnknownFields },
)

export const updateUserSchema = z
  .strictObject(
    {
      name: z.string().trim().min(2).max(120),
      role: roleSchema,
      active: z.boolean(),
      password: passwordSchema,
    },
    { error: rejectUnknownFields },
  )
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Envía al menos un campo para actualizar',
  })

export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
