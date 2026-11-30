import { z } from 'zod'

export const inventoryReportSchema = z.object({
  category_id: z.coerce
    .number({ error: 'La categoría no es válida' })
    .int({ error: 'La categoría no es válida' })
    .positive({ error: 'La categoría no es válida' })
    .optional(),
})

export type InventoryReportFilters = z.infer<typeof inventoryReportSchema>
