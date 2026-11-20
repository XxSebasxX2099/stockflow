import express from 'express'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'
import { requireAuth, requireRole } from '../src/middleware/auth.middleware.js'
import { errorHandler } from '../src/middleware/error.middleware.js'
import { signToken } from '../src/modules/auth/auth.token.js'

const app = createApp()

const adminToken = signToken({ id: 1, name: 'Administrador', role: 'admin' })
const warehouseToken = signToken({ id: 2, name: 'Almacenista', role: 'almacenista' })

const protectedApp = express()
protectedApp.get('/solo-admin', requireAuth, requireRole('admin'), (_req, res) => {
  res.json({ ok: true })
})
protectedApp.use(errorHandler)

describe('Inicio de sesión', () => {
  it('POST /api/auth/login rechaza un correo inválido', async () => {
    const response = await request(app).post('/api/auth/login').send({ email: 'no-es-correo', password: '123' })
    expect(response.status).toBe(400)
    expect(response.body.error.details[0].message).toBe('El correo no es válido')
  })

  it('POST /api/auth/login rechaza una contraseña vacía', async () => {
    const response = await request(app).post('/api/auth/login').send({ email: 'admin@stockflow.test', password: '' })
    expect(response.status).toBe(400)
  })

  it('GET /api/auth/me pide iniciar sesión si no hay token', async () => {
    const response = await request(app).get('/api/auth/me')
    expect(response.status).toBe(401)
    expect(response.body.error.message).toBe('Necesitas iniciar sesión')
  })

  it('GET /api/auth/me rechaza un token falso', async () => {
    const response = await request(app).get('/api/auth/me').set('Authorization', 'Bearer token-falso')
    expect(response.status).toBe(401)
  })
})

describe('Permisos por rol', () => {
  it('deja pasar al admin a una ruta solo de admin', async () => {
    const response = await request(protectedApp).get('/solo-admin').set('Authorization', `Bearer ${adminToken}`)
    expect(response.status).toBe(200)
  })

  it('no deja pasar al almacenista a una ruta solo de admin', async () => {
    const response = await request(protectedApp)
      .get('/solo-admin')
      .set('Authorization', `Bearer ${warehouseToken}`)
    expect(response.status).toBe(403)
    expect(response.body.error.message).toBe('No tienes permiso para hacer esto')
  })
})
