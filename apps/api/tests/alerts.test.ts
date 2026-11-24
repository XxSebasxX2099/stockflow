import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'

const app = createApp()

describe('Alertas de stock', () => {
  it('GET /api/alerts exige iniciar sesión', async () => {
    const response = await request(app).get('/api/alerts')

    expect(response.status).toBe(401)
  })
})