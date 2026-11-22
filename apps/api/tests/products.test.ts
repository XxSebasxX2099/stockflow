import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'
import { adminAuth } from './helpers.js'

const app = createApp()

describe('Validaciones de productos', () => {
  it('POST /api/products rechaza un producto sin nombre', async () => {
    const response = await request(app)
      .post('/api/products')
      .set('Authorization', adminAuth)
      .send({ sku: 'LAP-001', category_id: 1 })
    expect(response.status).toBe(400)
    expect(response.body.error.message).toBe('Datos inválidos')
  })

  it('POST /api/products rechaza un stock mínimo negativo', async () => {
    const response = await request(app)
      .post('/api/products')
      .set('Authorization', adminAuth)
      .send({ sku: 'LAP-001', name: 'Lápiz', category_id: 1, min_stock: -5 })
    expect(response.status).toBe(400)
  })

  it('PATCH /api/products/:id no deja cambiar el stock directo', async () => {
    const response = await request(app)
      .patch('/api/products/1')
      .set('Authorization', adminAuth)
      .send({ name: 'Lápiz', stock: 100 })
    expect(response.status).toBe(400)
    expect(response.body.error.details[0].message).toBe('Campo no permitido: stock')
  })

  it('POST /api/products rechaza campos que no existen', async () => {
    const response = await request(app)
      .post('/api/products')
      .set('Authorization', adminAuth)
      .send({ sku: 'LAP-001', name: 'Lápiz', category_id: 1, color: 'rojo' })
    expect(response.status).toBe(400)
    expect(response.body.error.details[0].message).toBe('Campo no permitido: color')
  })

  it('GET /api/products/abc responde 400 por id inválido', async () => {
    const response = await request(app)
      .get('/api/products/abc')
      .set('Authorization', adminAuth)
    expect(response.status).toBe(400)
  })
})
