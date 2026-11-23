import type { Request, Response } from 'express'
import { createMovementSchema, listMovementsSchema } from './movement.schema.js'
import * as movementService from './movement.service.js'

export async function list(req: Request, res: Response) {
  const filters = listMovementsSchema.parse(req.query)
  const movements = await movementService.listMovements(filters)
  res.json({ data: movements })
}

export async function create(req: Request, res: Response) {
  const data = createMovementSchema.parse(req.body)
  const movement = await movementService.registerMovement(data, req.user!.id)
  res.status(201).json({ data: movement })
}
