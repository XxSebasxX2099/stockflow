import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'
import { adminAuth, warehouseAuth } from './helpers.js'

const app = createApp()

describe('Usuarios', () => {
  it('GET /api/users pide iniciar sesión', async () => {
    const response = await request(app).get('/api/users')
    expect(response.status).toBe(401)
  })

  it('el almacenista no puede ver ni crear usuarios', async () => {
    const response = await request(app)
      .post('/api/users')
      .set('Authorization', warehouseAuth)
      .send({ name: 'Juan', email: 'juan@stockflow.test', password: 'juan12345', role: 'almacenista' })
    expect(response.status).toBe(403)
  })

  it('POST /api/users rechaza una contraseña corta', async () => {
    const response = await request(app)
      .post('/api/users')
      .set('Authorization', adminAuth)
      .send({ name: 'Juan', email: 'juan@stockflow.test', password: '123', role: 'almacenista' })
    expect(response.status).toBe(400)
    expect(response.body.error.details[0].message).toBe('La contraseña debe tener al menos 8 caracteres')
  })

  it('POST /api/users rechaza una contraseña de más de 72 caracteres', async () => {
    const response = await request(app)
      .post('/api/users')
      .set('Authorization', adminAuth)
      .send({ name: 'Juan', email: 'juan@stockflow.test', password: 'a'.repeat(73), role: 'almacenista' })
    expect(response.status).toBe(400)
    expect(response.body.error.details[0].message).toBe('La contraseña no puede pasar de 72 caracteres')
  })

  it('POST /api/users rechaza un rol que no existe', async () => {
    const response = await request(app)
      .post('/api/users')
      .set('Authorization', adminAuth)
      .send({ name: 'Juan', email: 'juan@stockflow.test', password: 'juan12345', role: 'jefe' })
    expect(response.status).toBe(400)
    expect(response.body.error.details[0].message).toBe('El rol debe ser admin o almacenista')
  })

  it('POST /api/users rechaza un correo inválido', async () => {
    const response = await request(app)
      .post('/api/users')
      .set('Authorization', adminAuth)
      .send({ name: 'Juan', email: 'juan', password: 'juan12345', role: 'almacenista' })
    expect(response.status).toBe(400)
  })

  it('PATCH /api/users/:id pide al menos un campo', async () => {
    const response = await request(app)
      .patch('/api/users/2')
      .set('Authorization', adminAuth)
      .send({})
    expect(response.status).toBe(400)
  })

  it('el admin no puede desactivarse a sí mismo', async () => {
    const response = await request(app)
      .patch('/api/users/1')
      .set('Authorization', adminAuth)
      .send({ active: false })
    expect(response.status).toBe(409)
    expect(response.body.error.message).toBe('No puedes desactivarte ni quitarte el rol de administrador')
  })
})
