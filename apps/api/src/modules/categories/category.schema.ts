import { z } from 'zod'
import { idParam, rejectUnknownFields } from '../../shared/validation.js'

export const categoryIdSchema = idParam('La categoría no es válida')

const nameSchema = z
  .string({ error: 'Escribe el nombre' })
  .trim()
  .min(2, 'El nombre debe tener al menos 2 caracteres')
  .max(80, 'El nombre no puede pasar de 80 caracteres')
const descriptionSchema = z
  .string({ error: 'La descripción debe ser texto' })
  .trim()
  .max(255, 'La descripción no puede pasar de 255 caracteres')

export const createCategorySchema = z.strictObject(
  {
    name: nameSchema,
    description: descriptionSchema.default(''),
  },
  { error: rejectUnknownFields },
)

export const updateCategorySchema = z
  .strictObject(
    {
      name: nameSchema,
      description: descriptionSchema,
    },
    { error: rejectUnknownFields },
  )
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Envía al menos un campo para actualizar',
  })

export const listCategoriesSchema = z.object({
  search: z.string().trim().max(100, 'La búsqueda no puede pasar de 100 caracteres').optional(),
})

export type CreateCategoryInput = z.infer<typeof createCategorySchema>
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>
export type ListCategoriesFilters = z.infer<typeof listCategoriesSchema>