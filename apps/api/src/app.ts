import cors from 'cors'
import express, { type ErrorRequestHandler } from 'express'
import { env } from './config/env.js'
import { healthRouter } from './routes/health.routes.js'

export function createApp() {
  const app = express()

  const origins = env.CORS_ORIGIN.split(',')
    .map((value) => value.trim())
    .filter(Boolean)

  app.use(cors({ origin: origins }))
  app.use(express.json({ limit: '100kb' }))

  app.use('/api/health', healthRouter)

  app.use((_req, res) => {
    res.status(404).json({
      error: { message: 'Ruta no encontrada' },
    })
  })

  const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
    console.error('Error interno en la API:', error)
    res.status(500).json({
      error: { message: 'Error interno del servidor' },
    })
  }
  app.use(errorHandler)

  return app
}
