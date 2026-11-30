export interface Category {
  id: number
  name: string
  description: string
  product_count: number
  created_at: string
}

export interface Product {
  id: number
  sku: string
  name: string
  description: string
  category_id: number
  category_name: string
  stock: number
  min_stock: number
  active: boolean
  created_at: string
  updated_at: string
}

export interface ProductInput {
  sku: string
  name: string
  description: string
  category_id: number
  min_stock: number
}

export interface ProductUpdate {
  name?: string
  description?: string
  category_id?: number
  min_stock?: number
  active?: boolean
}
export interface CategoryInput {
  name: string
  description: string
}

export type MovementType = 'entrada' | 'salida'

export interface Movement {
  id: number
  product_id: number
  product_sku: string
  product_name: string
  user_id: number
  user_name: string
  type: MovementType
  quantity: number
  note: string
  created_at: string
  balance: number
}

export interface MovementInput {
  product_id: number
  type: MovementType
  quantity: number
  note?: string
}

export type AlertLevel = 'agotado' | 'bajo'

export interface StockAlert {
  id: number
  sku: string
  name: string
  category_name: string
  stock: number
  min_stock: number
  missing: number
  level: AlertLevel
}
