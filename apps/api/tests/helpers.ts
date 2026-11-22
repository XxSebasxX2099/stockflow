import { signToken } from '../src/modules/auth/auth.token.js'

export const adminAuth = `Bearer ${signToken({ id: 1, name: 'Administrador', role: 'admin' })}`
export const warehouseAuth = `Bearer ${signToken({ id: 2, name: 'Almacenista', role: 'almacenista' })}`
