import type { Request, Response } from 'express'
import {
  categoryIdSchema,
  createCategorySchema,
  listCategoriesSchema,
  updateCategorySchema,
} from './category.schema.js'
import * as categoryService from './category.service.js'

export async function list(req: Request, res: Response) {
  const filters = listCategoriesSchema.parse(req.query)
  const categories = await categoryService.listCategories(filters)
  res.json({ data: categories })
}

export async function getById(req: Request, res: Response) {
  const id = categoryIdSchema.parse(req.params.id)
  const category = await categoryService.getCategory(id)
  res.json({ data: category })
}

export async function create(req: Request, res: Response) {
  const data = createCategorySchema.parse(req.body)
  const category = await categoryService.createCategory(data)
  res.status(201).json({ data: category })
}

export async function update(req: Request, res: Response) {
  const id = categoryIdSchema.parse(req.params.id)
  const data = updateCategorySchema.parse(req.body)
  const category = await categoryService.updateCategory(id, data)
  res.json({ data: category })
}