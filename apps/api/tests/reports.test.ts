import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'
import { warehouseAuth } from './helpers.js'

const app = createApp()

describe('Reporte de inventario', () => {
  it('GET /api/reports/inventory pide iniciar sesión', async () => {
    const response = await request(app).get('/api/reports/inventory')
    expect(response.status).toBe(401)
  })

  it('GET /api/reports/inventory rechaza una categoría que no es número', async () => {
    const response = await request(app)
      .get('/api/reports/inventory')
      .query({ category_id: 'abc' })
      .set('Authorization', warehouseAuth)
    expect(response.status).toBe(400)
    expect(response.body.error.details[0].message).toBe('La categoría no es válida')
  })

  it('GET /api/reports/inventory rechaza una categoría negativa', async () => {
    const response = await request(app)
      .get('/api/reports/inventory')
      .query({ category_id: -3 })
      .set('Authorization', warehouseAuth)
    expect(response.status).toBe(400)
  })
})
