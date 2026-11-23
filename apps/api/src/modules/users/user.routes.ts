import { Router } from 'express'
import { requireAuth, requireRole } from '../../middleware/auth.middleware.js'
import * as userController from './user.controller.js'

export const userRouter = Router()

userRouter.use(requireAuth, requireRole('admin'))

userRouter.get('/', userController.list)
userRouter.post('/', userController.create)
userRouter.patch('/:id', userController.update)
