import { AppError } from '../../shared/app-error.js'
import * as categoryRepository from './category.repository.js'
import type {
  CreateCategoryInput,
  ListCategoriesFilters,
  UpdateCategoryInput,
} from './category.schema.js'

export function listCategories(filters: ListCategoriesFilters) {
  return categoryRepository.findAll(filters)
}

export async function getCategory(id: number) {
  const category = await categoryRepository.findById(id)
  if (!category) {
    throw new AppError(404, 'Categoría no encontrada')
  }
  return category
}

export async function createCategory(data: CreateCategoryInput) {
  const id = await categoryRepository.create(data)
  return getCategory(id)
}

export async function updateCategory(id: number, data: UpdateCategoryInput) {
  const updated = await categoryRepository.update(id, data)
  if (!updated) {
    throw new AppError(404, 'Categoría no encontrada')
  }
  return getCategory(id)
}