import type { RequestHandler } from 'express'
import { type Role, verifyToken } from '../modules/auth/auth.token.js'
import { AppError } from '../shared/app-error.js'

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.get('authorization') ?? ''
  const [scheme, token] = header.split(' ')

  if (scheme !== 'Bearer' || !token) {
    next(new AppError(401, 'Necesitas iniciar sesión'))
    return
  }

  const user = verifyToken(token)
  if (!user) {
    next(new AppError(401, 'La sesión no es válida o ya expiró'))
    return
  }

  req.user = user
  next()
}

export function requireRole(...allowed: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user || !allowed.includes(req.user.role)) {
      next(new AppError(403, 'No tienes permiso para hacer esto'))
      return
    }
    next()
  }
}
