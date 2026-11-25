import { z } from 'zod'
import { idField, idParam, rejectUnknownFields } from '../../shared/validation.js'

export const movementTypes = ['entrada', 'salida'] as const

const typeSchema = z.enum(movementTypes, { error: 'El tipo debe ser entrada o salida' })

export const createMovementSchema = z.strictObject(
  {
    product_id: idField('El producto no es válido'),
    type: typeSchema,
    quantity: z
      .number({ error: 'La cantidad debe ser un número' })
      .int('La cantidad debe ser un número entero')
      .positive('La cantidad debe ser mayor a 0')
      .max(100000, 'La cantidad no puede pasar de 100000'),
    note: z
      .string({ error: 'La nota debe ser texto' })
      .trim()
      .max(255, 'La nota no puede pasar de 255 caracteres')
      .default(''),
  },
  { error: rejectUnknownFields },
)

export const listMovementsSchema = z.object({
  product_id: idParam('El producto no es válido').optional(),
  type: typeSchema.optional(),
  limit: z.coerce
    .number({ error: 'El límite debe ser un número' })
    .int('El límite debe ser un número entero')
    .min(1, 'El límite debe ser al menos 1')
    .max(200, 'El límite no puede pasar de 200')
    .default(50),
})

export type CreateMovementInput = z.infer<typeof createMovementSchema>
export type ListMovementsFilters = z.infer<typeof listMovementsSchema>
