import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'

const app = createApp()

describe('Validaciones de categorías', () => {
  it('POST /api/categories rechaza una categoría sin nombre', async () => {
    const response = await request(app).post('/api/categories').send({ description: 'Sin nombre' })

    expect(response.status).toBe(400)
    expect(response.body.error.message).toBe('Datos inválidos')
  })

  it('POST /api/categories rechaza un nombre demasiado corto', async () => {
    const response = await request(app).post('/api/categories').send({ name: 'A' })

    expect(response.status).toBe(400)
  })

  it('PATCH /api/categories/:id rechaza una actualización vacía', async () => {
    const response = await request(app).patch('/api/categories/1').send({})

    expect(response.status).toBe(400)
  })

  it('GET /api/categories/abc responde 400 por id inválido', async () => {
    const response = await request(app).get('/api/categories/abc')

    expect(response.status).toBe(400)
  })

  it('POST /api/categories rechaza campos que no existen', async () => {
    const response = await request(app)
      .post('/api/categories')
      .send({ name: 'Limpieza', color: 'rojo' })

    expect(response.status).toBe(400)
    expect(JSON.stringify(response.body)).toContain('Campo no permitido: color')
  })

  it('PATCH /api/categories/:id rechaza campos que no existen', async () => {
    const response = await request(app).patch('/api/categories/1').send({ color: 'rojo' })

    expect(response.status).toBe(400)
    expect(JSON.stringify(response.body)).toContain('Campo no permitido: color')
  })
})