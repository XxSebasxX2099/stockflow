import cors from 'cors'
import express from 'express'
import { env } from './config/env.js'
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js'
import { authRouter } from './modules/auth/auth.routes.js'
import { productRouter } from './modules/products/product.routes.js'
import { alertRouter } from './modules/alerts/alert.routes.js'
import { categoryRouter } from './modules/categories/category.routes.js'
import { movementRouter } from './modules/movements/movement.routes.js'
import { userRouter } from './modules/users/user.routes.js'
import { reportRouter } from './modules/reports/report.routes.js'
import { healthRouter } from './routes/health.routes.js'
import { requireAuth } from './middleware/auth.middleware.js'

export function createApp() {
  const app = express()

  const origins = env.CORS_ORIGIN.split(',')
    .map((value) => value.trim())
    .filter(Boolean)

  app.use(cors({ origin: origins }))
  app.use(express.json({ limit: '100kb' }))

  app.use('/api/health', healthRouter)
  app.use('/api/auth', authRouter)
  app.use('/api/products', productRouter)
  app.use('/api/alerts', requireAuth, alertRouter)
  app.use('/api/categories', categoryRouter)
  app.use('/api/movements', movementRouter)
  app.use('/api/users', userRouter)
  app.use('/api/reports', reportRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
