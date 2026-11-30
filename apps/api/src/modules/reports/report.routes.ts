import { Router } from 'express'
import { requireAuth } from '../../middleware/auth.middleware.js'
import * as reportController from './report.controller.js'

export const reportRouter = Router()

reportRouter.use(requireAuth)

reportRouter.get('/inventory', reportController.inventory)
