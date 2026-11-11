import { Router } from 'express'
import * as productController from './product.controller.js'

export const productRouter = Router()

productRouter.get('/', productController.list)
productRouter.get('/:id', productController.getById)
productRouter.post('/', productController.create)
productRouter.patch('/:id', productController.update)
