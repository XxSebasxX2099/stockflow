import { z } from 'zod'
import { idField, idParam, rejectUnknownFields } from '../../shared/validation.js'

export const MAX_MIN_STOCK = 100000

export const productIdSchema = idParam('El producto no es válido')

const skuSchema = z
  .string({ error: 'Escribe el SKU' })
  .trim()
  .min(2, 'El SKU debe tener al menos 2 caracteres')
  .max(40, 'El SKU no puede pasar de 40 caracteres')
  .toUpperCase()
const nameSchema = z
  .string({ error: 'Escribe el nombre' })
  .trim()
  .min(2, 'El nombre debe tener al menos 2 caracteres')
  .max(150, 'El nombre no puede pasar de 150 caracteres')
const descriptionSchema = z
  .string({ error: 'La descripción debe ser texto' })
  .trim()
  .max(500, 'La descripción no puede pasar de 500 caracteres')
const minStockSchema = z
  .number({ error: 'El stock mínimo debe ser un número' })
  .int('El stock mínimo debe ser un número entero')
  .min(0, 'El stock mínimo no puede ser negativo')
  .max(MAX_MIN_STOCK, `El stock mínimo no puede pasar de ${MAX_MIN_STOCK}`)
const categorySchema = idField('La categoría no es válida')

export const createProductSchema = z.strictObject(
  {
    sku: skuSchema,
    name: nameSchema,
    description: descriptionSchema.default(''),
    category_id: categorySchema,
    min_stock: minStockSchema.default(0),
  },
  { error: rejectUnknownFields },
)

export const updateProductSchema = z
  .strictObject(
    {
      sku: skuSchema,
      name: nameSchema,
      description: descriptionSchema,
      category_id: categorySchema,
      min_stock: minStockSchema,
      active: z.boolean({ error: 'Activo debe ser verdadero o falso' }),
    },
    { error: rejectUnknownFields },
  )
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Envía al menos un campo para actualizar',
  })

export const listProductsSchema = z.object({
  search: z.string().trim().max(100, 'La búsqueda no puede pasar de 100 caracteres').optional(),
  category_id: idParam('La categoría no es válida').optional(),
  active: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional(),
})

export type CreateProductInput = z.infer<typeof createProductSchema>
export type UpdateProductInput = z.infer<typeof updateProductSchema>
export type ListProductsFilters = z.infer<typeof listProductsSchema>
