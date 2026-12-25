import type { TimelineQuery } from '../schemas/customer.schema.js'
import type { Request, Response } from 'express'
import { currentTenant } from '../middleware/tenant.js'
import type { AssignBody } from '../schemas/assign.schema.js'
import type { BoardQuery, CloseBody, DealBody, DealQuery, DealUpdate, MoveBody } from '../schemas/deal.schema.js'
import * as dealService from '../services/deal.service.js'

const id = (req: Request) => String(req.params.id)

export async function listDeals(req: Request, res: Response) {
  res.json(await dealService.listDeals(currentTenant(req), res.locals.query as DealQuery))
}

export async function getBoard(req: Request, res: Response) {
  res.json(await dealService.getBoard(currentTenant(req), res.locals.query as BoardQuery))
}

export async function getDeal(req: Request, res: Response) {
  res.json({ deal: await dealService.getDeal(currentTenant(req), id(req)) })
}

export async function createDeal(req: Request, res: Response) {
  res.status(201).json({ deal: await dealService.createDeal(currentTenant(req), req.body as DealBody) })
}

export async function updateDeal(req: Request, res: Response) {
  res.json({ deal: await dealService.updateDeal(currentTenant(req), id(req), req.body as DealUpdate) })
}

export async function moveDeal(req: Request, res: Response) {
  res.json({ deal: await dealService.moveDeal(currentTenant(req), id(req), req.body as MoveBody) })
}

export async function closeDeal(req: Request, res: Response) {
  res.json({ deal: await dealService.closeDeal(currentTenant(req), id(req), req.body as CloseBody) })
}

export async function reopenDeal(req: Request, res: Response) {
  res.json({ deal: await dealService.reopenDeal(currentTenant(req), id(req)) })
}

export async function assignDeal(req: Request, res: Response) {
  const { ownerId } = req.body as AssignBody
  res.json({ deal: await dealService.assignDeal(currentTenant(req), id(req), ownerId) })
}

export async function deleteDeal(req: Request, res: Response) {
  await dealService.deleteDeal(currentTenant(req), id(req))
  res.status(204).end()
}

export async function getTimeline(req: Request, res: Response) {
  const { limit } = res.locals.query as TimelineQuery
  res.json({ data: await dealService.getDealTimeline(currentTenant(req), String(req.params.id), limit) })
}
