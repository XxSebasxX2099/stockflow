import { AppError } from '../../shared/app-error.js'
import * as productRepository from './product.repository.js'
import type { CreateProductInput, ListProductsFilters, UpdateProductInput } from './product.schema.js'

export function listProducts(filters: ListProductsFilters) {
  return productRepository.findAll(filters)
}

export async function getProduct(id: number) {
  const product = await productRepository.findById(id)
  if (!product) {
    throw new AppError(404, 'Producto no encontrado')
  }
  return product
}

export async function createProduct(data: CreateProductInput) {
  const id = await productRepository.create(data)
  return getProduct(id)
}

export async function updateProduct(id: number, data: UpdateProductInput) {
  const updated = await productRepository.update(id, data)
  if (!updated) {
    throw new AppError(404, 'Producto no encontrado')
  }
  return getProduct(id)
}
