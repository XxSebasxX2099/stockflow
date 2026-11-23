import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'
import { adminAuth } from './helpers.js'

const app = createApp()

describe('Validaciones de movimientos', () => {
  it('POST /api/movements rechaza un movimiento sin tipo', async () => {
    const response = await request(app)
      .post('/api/movements')
      .set('Authorization', adminAuth)
      .send({ product_id: 1, quantity: 5 })
    expect(response.status).toBe(400)
    expect(response.body.error.message).toBe('Datos inválidos')
  })

  it('POST /api/movements rechaza un tipo que no es entrada ni salida', async () => {
    const response = await request(app)
      .post('/api/movements')
      .set('Authorization', adminAuth)
      .send({ product_id: 1, type: 'ajuste', quantity: 5 })
    expect(response.status).toBe(400)
    expect(response.body.error.details[0].message).toBe('El tipo debe ser entrada o salida')
  })

  it('POST /api/movements rechaza una cantidad de cero', async () => {
    const response = await request(app)
      .post('/api/movements')
      .set('Authorization', adminAuth)
      .send({ product_id: 1, type: 'entrada', quantity: 0 })
    expect(response.status).toBe(400)
  })

  it('POST /api/movements rechaza una cantidad con decimales', async () => {
    const response = await request(app)
      .post('/api/movements')
      .set('Authorization', adminAuth)
      .send({ product_id: 1, type: 'salida', quantity: 2.5 })
    expect(response.status).toBe(400)
  })

  it('POST /api/movements no deja mandar el stock directo', async () => {
    const response = await request(app)
      .post('/api/movements')
      .set('Authorization', adminAuth)
      .send({ product_id: 1, type: 'entrada', quantity: 5, stock: 100 })
    expect(response.status).toBe(400)
    expect(response.body.error.details[0].message).toBe('Campo no permitido: stock')
  })

  it('GET /api/movements rechaza un product_id inválido', async () => {
    const response = await request(app)
      .get('/api/movements?product_id=abc')
      .set('Authorization', adminAuth)
    expect(response.status).toBe(400)
  })
})
