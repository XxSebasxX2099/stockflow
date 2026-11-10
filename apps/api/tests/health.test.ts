import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'

const app = createApp()

describe('StockFlow API', () => {
  it('GET /api/health responde que la API está activa', async () => {
    const response = await request(app).get('/api/health')
    expect(response.status).toBe(200)
    expect(response.body.status).toBe('ok')
    expect(response.body.service).toBe('stockflow-api')
  })

  it('una ruta que no existe responde 404', async () => {
    const response = await request(app).get('/api/no-existe')
    expect(response.status).toBe(404)
    expect(response.body.error.message).toBe('Ruta no encontrada')
  })
})
