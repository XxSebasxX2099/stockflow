import { z } from 'zod'
import { rejectUnknownFields } from '../../shared/validation.js'

export const movementTypes = ['entrada', 'salida'] as const

const typeSchema = z.enum(movementTypes, { error: 'El tipo debe ser entrada o salida' })

export const createMovementSchema = z.strictObject(
  {
    product_id: z.number().int().positive(),
    user_id: z.number().int().positive(),
    type: typeSchema,
    quantity: z.number().int().positive().max(100000),
    note: z.string().trim().max(255).default(''),
  },
  { error: rejectUnknownFields },
)

export const listMovementsSchema = z.object({
  product_id: z.coerce.number().int().positive().optional(),
  type: typeSchema.optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
})

export type CreateMovementInput = z.infer<typeof createMovementSchema>
export type ListMovementsFilters = z.infer<typeof listMovementsSchema>
