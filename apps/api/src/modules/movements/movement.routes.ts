import { Router } from 'express'
import * as movementController from './movement.controller.js'

export const movementRouter = Router()

movementRouter.get('/', movementController.list)
movementRouter.post('/', movementController.create)
