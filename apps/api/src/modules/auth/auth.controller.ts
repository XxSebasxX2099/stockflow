import type { Request, Response } from 'express'
import { loginSchema } from './auth.schema.js'
import * as authService from './auth.service.js'

export async function login(req: Request, res: Response) {
  const data = loginSchema.parse(req.body)
  const session = await authService.login(data)
  res.json({ data: session })
}

export async function me(req: Request, res: Response) {
  const user = await authService.getCurrentUser(req.user!.id)
  res.json({ data: user })
}
