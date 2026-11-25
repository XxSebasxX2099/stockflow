import type { Request, Response } from 'express'
import * as alertService from './alert.service.js'

export async function list(_req: Request, res: Response) {
  const alerts = await alertService.listAlerts()
  res.json({ data: alerts })
}