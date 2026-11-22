import { Router } from 'express'
import { requireAuth } from '../../middleware/auth.middleware.js'
import * as movementController from './movement.controller.js'

export const movementRouter = Router()

movementRouter.use(requireAuth)

movementRouter.get('/', movementController.list)
movementRouter.post('/', movementController.create)
