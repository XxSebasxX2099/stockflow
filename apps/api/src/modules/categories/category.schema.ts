import { z } from 'zod'
import { rejectUnknownFields } from '../../shared/validation.js'

export const categoryIdSchema = z.coerce.number().int().positive()

export const createCategorySchema = z.strictObject(
  {
    name: z.string().trim().min(2).max(80),
    description: z.string().trim().max(255).default(''),
  },
  { error: rejectUnknownFields },
)

export const updateCategorySchema = z
  .strictObject(
    {
      name: z.string().trim().min(2).max(80),
      description: z.string().trim().max(255),
    },
    { error: rejectUnknownFields },
  )
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Envía al menos un campo para actualizar',
  })

export const listCategoriesSchema = z.object({
  search: z.string().trim().max(100).optional(),
})

export type CreateCategoryInput = z.infer<typeof createCategorySchema>
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>
export type ListCategoriesFilters = z.infer<typeof listCategoriesSchema>