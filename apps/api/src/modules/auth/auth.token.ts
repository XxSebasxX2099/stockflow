import jwt, { type SignOptions } from 'jsonwebtoken'
import { env } from '../../config/env.js'

export const roles = ['admin', 'almacenista'] as const
export type Role = (typeof roles)[number]

export interface AuthUser {
  id: number
  name: string
  role: Role
}

interface TokenPayload {
  sub: string
  name: string
  role: Role
}

export function signToken(user: AuthUser) {
  const payload: TokenPayload = { sub: String(user.id), name: user.name, role: user.role }
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  })
}

export function verifyToken(token: string): AuthUser | null {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as TokenPayload
    const id = Number(payload.sub)
    if (!Number.isInteger(id) || !roles.includes(payload.role)) {
      return null
    }
    return { id, name: payload.name, role: payload.role }
  } catch {
    return null
  }
}
