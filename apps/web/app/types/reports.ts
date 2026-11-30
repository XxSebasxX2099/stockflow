export type StockStatus = 'agotado' | 'bajo' | 'ok'

export interface InventoryReportRow {
  id: number
  sku: string
  name: string
  category_id: number
  category_name: string
  stock: number
  min_stock: number
  status: StockStatus
}

export interface InventoryReportCategory {
  category_id: number
  category_name: string
  products: number
  units: number
  low_stock: number
  out_of_stock: number
}

export interface InventoryReport {
  generated_at: string
  summary: {
    products: number
    units: number
    low_stock: number
    out_of_stock: number
  }
  categories: InventoryReportCategory[]
  products: InventoryReportRow[]
}

export const statusLabels: Record<StockStatus, string> = {
  agotado: 'Agotado',
  bajo: 'Stock bajo',
  ok: 'Disponible',
}
