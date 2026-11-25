import express from 'express'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'
import { errorHandler } from '../src/middleware/error.middleware.js'
import { likePattern } from '../src/shared/validation.js'
import { adminAuth, warehouseAuth } from './helpers.js'

const app = createApp()

describe('Límites de números', () => {
  it('POST /api/products rechaza un stock mínimo de más de 100000', async () => {
    const response = await request(app)
      .post('/api/products')
      .set('Authorization', adminAuth)
      .send({ sku: 'LAP-002', name: 'Lápiz', category_id: 1, min_stock: 100001 })
    expect(response.status).toBe(400)
    expect(response.body.error.details[0].message).toBe('El stock mínimo no puede pasar de 100000')
  })

  it('PATCH /api/products/:id rechaza un stock mínimo enorme', async () => {
    const response = await request(app)
      .patch('/api/products/1')
      .set('Authorization', adminAuth)
      .send({ min_stock: 3000000000 })
    expect(response.status).toBe(400)
  })

  it('GET /api/products/:id rechaza un id más grande de lo que cabe en la base', async () => {
    const response = await request(app)
      .get('/api/products/99999999999')
      .set('Authorization', adminAuth)
    expect(response.status).toBe(400)
    expect(response.body.error.details[0].message).toBe('El producto no es válido')
  })

  it('POST /api/products rechaza una categoría enorme', async () => {
    const response = await request(app)
      .post('/api/products')
      .set('Authorization', adminAuth)
      .send({ sku: 'LAP-002', name: 'Lápiz', category_id: 99999999999 })
    expect(response.status).toBe(400)
    expect(response.body.error.details[0].message).toBe('La categoría no es válida')
  })

  it('POST /api/movements rechaza un producto enorme', async () => {
    const response = await request(app)
      .post('/api/movements')
      .set('Authorization', warehouseAuth)
      .send({ product_id: 99999999999, type: 'entrada', quantity: 5 })
    expect(response.status).toBe(400)
    expect(response.body.error.details[0].message).toBe('El producto no es válido')
  })

  it('un número fuera de rango en la base responde 400 y no 500', async () => {
    const broken = express()
    broken.get('/', () => {
      throw Object.assign(new Error('value out of range for type integer'), { code: '22003' })
    })
    broken.use(errorHandler)

    const response = await request(broken).get('/')
    expect(response.status).toBe(400)
    expect(response.body.error.message).toBe('Un número está fuera del rango permitido')
  })
})

describe('Mensajes en español', () => {
  it('POST /api/products responde en español si el nombre es muy corto', async () => {
    const response = await request(app)
      .post('/api/products')
      .set('Authorization', adminAuth)
      .send({ sku: 'LAP-002', name: 'A', category_id: 1 })
    expect(response.status).toBe(400)
    expect(response.body.error.details[0].message).toBe('El nombre debe tener al menos 2 caracteres')
  })

  it('POST /api/categories responde en español si el nombre es muy corto', async () => {
    const response = await request(app)
      .post('/api/categories')
      .set('Authorization', adminAuth)
      .send({ name: 'A' })
    expect(response.status).toBe(400)
    expect(response.body.error.details[0].message).toBe('El nombre debe tener al menos 2 caracteres')
  })
})

describe('Búsqueda con % y _', () => {
  it('deja igual una búsqueda normal', () => {
    expect(likePattern('cab')).toBe('%cab%')
  })

  it('trata el % como una letra normal', () => {
    expect(likePattern('50%')).toBe('%50\\%%')
  })

  it('trata el _ como una letra normal', () => {
    expect(likePattern('a_b')).toBe('%a\\_b%')
  })
})
