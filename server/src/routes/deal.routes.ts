import { timelineQuerySchema } from '../schemas/customer.schema.js'
import { Router } from 'express'
import {
  assignDeal, closeDeal, createDeal, deleteDeal, getBoard, getDeal, listDeals, moveDeal, reopenDeal, updateDeal,
  getTimeline,
} from '../controllers/deal.controller.js'
import { requirePermission } from '../middleware/permission.js'
import { validate } from '../middleware/validate.js'
import { assignSchema } from '../schemas/assign.schema.js'
import {
  boardQuerySchema, closeSchema, dealBodySchema, dealQuerySchema, dealUpdateSchema, moveSchema,
} from '../schemas/deal.schema.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const dealRoutes = Router()

dealRoutes.get('/', requirePermission('deal:view'), validate(dealQuerySchema, 'query'), asyncHandler(listDeals))
dealRoutes.get('/board', requirePermission('deal:view'), validate(boardQuerySchema, 'query'), asyncHandler(getBoard))
dealRoutes.post('/', requirePermission('deal:create'), validate(dealBodySchema), asyncHandler(createDeal))
dealRoutes.get('/:id', requirePermission('deal:view'), asyncHandler(getDeal))
dealRoutes.get('/:id/timeline', requirePermission('deal:view'), validate(timelineQuerySchema, 'query'), asyncHandler(getTimeline))
dealRoutes.put('/:id', requirePermission('deal:edit'), validate(dealUpdateSchema), asyncHandler(updateDeal))
dealRoutes.patch('/:id/move', requirePermission('deal:edit'), validate(moveSchema), asyncHandler(moveDeal))
dealRoutes.post('/:id/close', requirePermission('deal:edit'), validate(closeSchema), asyncHandler(closeDeal))
dealRoutes.post('/:id/reopen', requirePermission('deal:edit'), asyncHandler(reopenDeal))
dealRoutes.patch('/:id/assign', requirePermission('deal:assign'), validate(assignSchema), asyncHandler(assignDeal))
dealRoutes.delete('/:id', requirePermission('deal:delete'), asyncHandler(deleteDeal))
