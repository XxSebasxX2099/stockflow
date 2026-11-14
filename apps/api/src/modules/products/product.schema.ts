import { z } from 'zod'
import { rejectUnknownFields } from '../../shared/validation.js'

export const productIdSchema = z.coerce.number().int().positive()

export const createProductSchema = z.strictObject(
  {
    sku: z.string().trim().min(2).max(40).toUpperCase(),
    name: z.string().trim().min(2).max(150),
    description: z.string().trim().max(500).default(''),
    category_id: z.number().int().positive(),
    min_stock: z.number().int().min(0).default(0),
  },
  { error: rejectUnknownFields },
)

export const updateProductSchema = z
  .strictObject(
    {
      sku: z.string().trim().min(2).max(40).toUpperCase(),
      name: z.string().trim().min(2).max(150),
      description: z.string().trim().max(500),
      category_id: z.number().int().positive(),
      min_stock: z.number().int().min(0),
      active: z.boolean(),
    },
    { error: rejectUnknownFields },
  )
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Envía al menos un campo para actualizar',
  })

export const listProductsSchema = z.object({
  search: z.string().trim().max(100).optional(),
  category_id: z.coerce.number().int().positive().optional(),
  active: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional(),
})

export type CreateProductInput = z.infer<typeof createProductSchema>
export type UpdateProductInput = z.infer<typeof updateProductSchema>
export type ListProductsFilters = z.infer<typeof listProductsSchema>
