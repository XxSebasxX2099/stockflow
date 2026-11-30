import { AppError } from '../../shared/app-error.js'
import * as reportRepository from './report.repository.js'
import type { InventoryRow } from './report.repository.js'
import type { InventoryReportFilters } from './report.schema.js'

interface CategoryTotals {
  category_id: number
  category_name: string
  products: number
  units: number
  low_stock: number
  out_of_stock: number
}

function countByCategory(rows: InventoryRow[]) {
  const totals = new Map<number, CategoryTotals>()

  for (const row of rows) {
    const current = totals.get(row.category_id) ?? {
      category_id: row.category_id,
      category_name: row.category_name,
      products: 0,
      units: 0,
      low_stock: 0,
      out_of_stock: 0,
    }
    current.products += 1
    current.units += row.stock
    if (row.status === 'bajo') current.low_stock += 1
    if (row.status === 'agotado') current.out_of_stock += 1
    totals.set(row.category_id, current)
  }

  return [...totals.values()]
}

export async function getInventoryReport(filters: InventoryReportFilters) {
  if (filters.category_id && !(await reportRepository.categoryExists(filters.category_id))) {
    throw new AppError(404, 'Categoría no encontrada')
  }

  const products = await reportRepository.findActiveProducts(filters)
  const categories = countByCategory(products)

  return {
    generated_at: new Date().toISOString(),
    summary: {
      products: products.length,
      units: products.reduce((total, row) => total + row.stock, 0),
      low_stock: products.filter((row) => row.status === 'bajo').length,
      out_of_stock: products.filter((row) => row.status === 'agotado').length,
    },
    categories,
    products,
  }
}
