import { Router } from 'express'
import { pool } from '../db.js'

export const healthRouter = Router()

healthRouter.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'stockflow-api',
    timestamp: new Date().toISOString(),
  })
})

healthRouter.get('/db', async (_req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ status: 'ok', database: 'conectada' })
  } catch (error) {
    console.error('Error de conexión con PostgreSQL:', error)
    res.status(503).json({ status: 'error', database: 'sin conexión' })
  }
})
