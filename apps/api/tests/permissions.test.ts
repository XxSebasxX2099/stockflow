import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'
import { warehouseAuth } from './helpers.js'

const app = createApp()

describe('Rutas protegidas', () => {
  it('GET /api/products pide iniciar sesión', async () => {
    const response = await request(app).get('/api/products')
    expect(response.status).toBe(401)
    expect(response.body.error.message).toBe('Necesitas iniciar sesión')
  })

  it('POST /api/movements pide iniciar sesión', async () => {
    const response = await request(app)
      .post('/api/movements')
      .send({ product_id: 1, type: 'entrada', quantity: 5 })
    expect(response.status).toBe(401)
  })

  it('el almacenista no puede crear productos', async () => {
    const response = await request(app)
      .post('/api/products')
      .set('Authorization', warehouseAuth)
      .send({ sku: 'LAP-009', name: 'Lápiz', category_id: 1 })
    expect(response.status).toBe(403)
    expect(response.body.error.message).toBe('No tienes permiso para hacer esto')
  })

  it('el almacenista no puede editar categorías', async () => {
    const response = await request(app)
      .patch('/api/categories/1')
      .set('Authorization', warehouseAuth)
      .send({ name: 'Otra' })
    expect(response.status).toBe(403)
  })

  it('POST /api/movements ya no acepta user_id en el cuerpo', async () => {
    const response = await request(app)
      .post('/api/movements')
      .set('Authorization', warehouseAuth)
      .send({ product_id: 1, user_id: 1, type: 'entrada', quantity: 5 })
    expect(response.status).toBe(400)
    expect(response.body.error.details[0].message).toBe('Campo no permitido: user_id')
  })
})
