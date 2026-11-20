import type { AuthUser } from '../modules/auth/auth.token.js'

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser
    }
  }
}

export {}
