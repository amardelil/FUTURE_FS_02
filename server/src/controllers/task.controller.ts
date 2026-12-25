import type { Request, Response } from 'express'
import { currentTenant } from '../middleware/tenant.js'
import type { AssignBody } from '../schemas/assign.schema.js'
import type { CompleteBody, TaskBody, TaskQuery, TaskUpdate } from '../schemas/task.schema.js'
import * as taskService from '../services/task.service.js'
const id = (req: Request) => String(req.params.id)
export async function listTasks(req: Request, res: Response) { res.json(await taskService.listTasks(currentTenant(req), res.locals.query as TaskQuery)) }
export async function taskSummary(req: Request, res: Response) { res.json(await taskService.taskSummary(currentTenant(req))) }
export async function createTask(req: Request, res: Response) { res.status(201).json({ task: await taskService.createTask(currentTenant(req), req.body as TaskBody) }) }
export async function updateTask(req: Request, res: Response) { res.json({ task: await taskService.updateTask(currentTenant(req), id(req), req.body as TaskUpdate) }) }
export async function completeTask(req: Request, res: Response) { res.json({ task: await taskService.completeTask(currentTenant(req), id(req), req.body as CompleteBody) }) }
export async function assignTask(req: Request, res: Response) { const { ownerId } = req.body as AssignBody; res.json({ task: await taskService.assignTask(currentTenant(req), id(req), ownerId) }) }
export async function deleteTask(req: Request, res: Response) { await taskService.deleteTask(currentTenant(req), id(req)); res.status(204).end() }
