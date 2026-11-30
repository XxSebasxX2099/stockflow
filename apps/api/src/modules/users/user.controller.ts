import type { Request, Response } from 'express'
import { createUserSchema, updateUserSchema, userIdSchema } from './user.schema.js'
import * as userService from './user.service.js'

export async function list(_req: Request, res: Response) {
  const users = await userService.listUsers()
  res.json({ data: users })
}

export async function create(req: Request, res: Response) {
  const data = createUserSchema.parse(req.body)
  const user = await userService.createUser(data)
  res.status(201).json({ data: user })
}

export async function update(req: Request, res: Response) {
  const id = userIdSchema.parse(req.params.id)
  const data = updateUserSchema.parse(req.body)
  const user = await userService.updateUser(id, data, req.user!.id)
  res.json({ data: user })
}
