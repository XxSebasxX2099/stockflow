import { z } from 'zod'

export const categoryIdSchema = z.coerce.number().int().positive()

export const createCategorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(255).default(''),
})

export const updateCategorySchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    description: z.string().trim().max(255),
  })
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