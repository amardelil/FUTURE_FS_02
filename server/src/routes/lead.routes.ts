import { Router } from 'express'
import {
  assign, bulkDelete, bulkUpdateStatus, convert, createLead, deleteLead, getLead, listLeads, updateLead,
} from '../controllers/lead.controller.js'
import { requirePermission } from '../middleware/permission.js'
import { validate } from '../middleware/validate.js'
import { assignSchema } from '../schemas/assign.schema.js'
import { bulkDeleteSchema, bulkStatusSchema, leadBodySchema, leadQuerySchema } from '../schemas/lead.schema.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const leadRoutes = Router()

leadRoutes.get('/', requirePermission('lead:view'), validate(leadQuerySchema, 'query'), asyncHandler(listLeads))
leadRoutes.post('/', requirePermission('lead:create'), validate(leadBodySchema), asyncHandler(createLead))
leadRoutes.patch('/bulk/status', requirePermission('lead:bulk'), validate(bulkStatusSchema), asyncHandler(bulkUpdateStatus))
leadRoutes.delete('/bulk', requirePermission('lead:bulk'), validate(bulkDeleteSchema), asyncHandler(bulkDelete))
leadRoutes.get('/:id', requirePermission('lead:view'), asyncHandler(getLead))
leadRoutes.put('/:id', requirePermission('lead:edit'), validate(leadBodySchema), asyncHandler(updateLead))
leadRoutes.post('/:id/convert', requirePermission('lead:convert'), asyncHandler(convert))
leadRoutes.patch('/:id/assign', requirePermission('lead:assign'), validate(assignSchema), asyncHandler(assign))
leadRoutes.delete('/:id', requirePermission('lead:delete'), asyncHandler(deleteLead))