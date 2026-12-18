import type { Request, Response } from 'express'
import { currentTenant } from '../middleware/tenant.js'
import type { AssignBody } from '../schemas/assign.schema.js'
import type { CustomerBody, CustomerQuery, TimelineQuery } from '../schemas/customer.schema.js'
import * as customerService from '../services/customer.service.js'

export async function listCustomers(req: Request, res: Response) {
  res.json(await customerService.listCustomers(currentTenant(req), res.locals.query as CustomerQuery))
}

export async function listTags(req: Request, res: Response) {
  res.json({ data: await customerService.listTags(currentTenant(req)) })
}

export async function getCustomer(req: Request, res: Response) {
  res.json({ customer: await customerService.getCustomer(currentTenant(req), String(req.params.id)) })
}

export async function getTimeline(req: Request, res: Response) {
  const { limit } = res.locals.query as TimelineQuery
  res.json({ data: await customerService.getTimeline(currentTenant(req), String(req.params.id), limit) })
}

export async function createCustomer(req: Request, res: Response) {
  res.status(201).json({ customer: await customerService.createCustomer(currentTenant(req), req.body as CustomerBody) })
}

export async function updateCustomer(req: Request, res: Response) {
  res.json({ customer: await customerService.updateCustomer(currentTenant(req), String(req.params.id), req.body as CustomerBody) })
}

export async function assignCustomer(req: Request, res: Response) {
  const { ownerId } = req.body as AssignBody
  res.json({ customer: await customerService.assignCustomer(currentTenant(req), String(req.params.id), ownerId) })
}

export async function deleteCustomer(req: Request, res: Response) {
  await customerService.deleteCustomer(currentTenant(req), String(req.params.id))
  res.status(204).end()
}