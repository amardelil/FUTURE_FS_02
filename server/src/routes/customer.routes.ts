import { Router } from 'express'
import {
  assignCustomer, createCustomer, deleteCustomer, getCustomer, getTimeline, listCustomers, listTags, updateCustomer,
} from '../controllers/customer.controller.js'
import { requirePermission } from '../middleware/permission.js'
import { validate } from '../middleware/validate.js'
import { assignSchema } from '../schemas/assign.schema.js'
import { customerBodySchema, customerQuerySchema, timelineQuerySchema } from '../schemas/customer.schema.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const customerRoutes = Router()

customerRoutes.get('/', requirePermission('customer:view'), validate(customerQuerySchema, 'query'), asyncHandler(listCustomers))
customerRoutes.get('/tags', requirePermission('customer:view'), asyncHandler(listTags))
customerRoutes.post('/', requirePermission('customer:create'), validate(customerBodySchema), asyncHandler(createCustomer))
customerRoutes.get('/:id', requirePermission('customer:view'), asyncHandler(getCustomer))
customerRoutes.get('/:id/timeline', requirePermission('customer:view'), validate(timelineQuerySchema, 'query'), asyncHandler(getTimeline))
customerRoutes.put('/:id', requirePermission('customer:edit'), validate(customerBodySchema), asyncHandler(updateCustomer))
customerRoutes.patch('/:id/assign', requirePermission('customer:assign'), validate(assignSchema), asyncHandler(assignCustomer))
customerRoutes.delete('/:id', requirePermission('customer:delete'), asyncHandler(deleteCustomer))