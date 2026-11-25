import { Router } from 'express'
import * as alertController from './alert.controller.js'

export const alertRouter = Router()

alertRouter.get('/', alertController.list)