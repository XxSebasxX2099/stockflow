import { Router } from 'express'
import { requireAuth, requireRole } from '../../middleware/auth.middleware.js'
import * as categoryController from './category.controller.js'

export const categoryRouter = Router()

categoryRouter.use(requireAuth)

categoryRouter.get('/', categoryController.list)
categoryRouter.get('/:id', categoryController.getById)
categoryRouter.post('/', requireRole('admin'), categoryController.create)
categoryRouter.patch('/:id', requireRole('admin'), categoryController.update)
