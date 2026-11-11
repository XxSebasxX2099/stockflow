import type { Request, Response } from 'express'
import {
  createProductSchema,
  listProductsSchema,
  productIdSchema,
  updateProductSchema,
} from './product.schema.js'
import * as productService from './product.service.js'

export async function list(req: Request, res: Response) {
  const filters = listProductsSchema.parse(req.query)
  const products = await productService.listProducts(filters)
  res.json({ data: products })
}

export async function getById(req: Request, res: Response) {
  const id = productIdSchema.parse(req.params.id)
  const product = await productService.getProduct(id)
  res.json({ data: product })
}

export async function create(req: Request, res: Response) {
  const data = createProductSchema.parse(req.body)
  const product = await productService.createProduct(data)
  res.status(201).json({ data: product })
}

export async function update(req: Request, res: Response) {
  const id = productIdSchema.parse(req.params.id)
  const data = updateProductSchema.parse(req.body)
  const product = await productService.updateProduct(id, data)
  res.json({ data: product })
}
