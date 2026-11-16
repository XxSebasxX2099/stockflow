import type { st } from "vue-router/dist/index-C9OR5_k_.js"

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

export interface CategoryInput {
  name: string
  description: string
}