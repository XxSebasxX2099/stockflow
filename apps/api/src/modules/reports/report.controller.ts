import type { Request, Response } from 'express'
import { inventoryReportSchema } from './report.schema.js'
import * as reportService from './report.service.js'

export async function inventory(req: Request, res: Response) {
  const filters = inventoryReportSchema.parse(req.query)
  const report = await reportService.getInventoryReport(filters)
  res.json({ data: report })
}
