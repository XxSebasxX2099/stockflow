import { Router } from 'express'
import * as categoryController from './category.controller.js'

export const categoryRouter = Router()

categoryRouter.get('/', categoryController.list)
categoryRouter.get('/:id', categoryController.getById)
categoryRouter.post('/', categoryController.create)
categoryRouter.patch('/:id', categoryController.update)