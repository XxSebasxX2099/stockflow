import { Router } from 'express'
import { requireAuth, requireRole } from '../../middleware/auth.middleware.js'
import * as productController from './product.controller.js'

export const productRouter = Router()

productRouter.use(requireAuth)

productRouter.get('/', productController.list)
productRouter.get('/:id', productController.getById)
productRouter.post('/', requireRole('admin'), productController.create)
productRouter.patch('/:id', requireRole('admin'), productController.update)
