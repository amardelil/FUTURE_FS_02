import { Router } from 'express'
import { assignTask, completeTask, createTask, deleteTask, listTasks, taskSummary, updateTask } from '../controllers/task.controller.js'
import { requirePermission } from '../middleware/permission.js'
import { validate } from '../middleware/validate.js'
import { assignSchema } from '../schemas/assign.schema.js'
import { completeSchema, taskBodySchema, taskQuerySchema, taskUpdateSchema } from '../schemas/task.schema.js'
import { asyncHandler } from '../utils/asyncHandler.js'
export const taskRoutes = Router()
taskRoutes.get('/', requirePermission('task:view'), validate(taskQuerySchema, 'query'), asyncHandler(listTasks))
taskRoutes.get('/summary', requirePermission('task:view'), asyncHandler(taskSummary))
taskRoutes.post('/', requirePermission('task:create'), validate(taskBodySchema), asyncHandler(createTask))
taskRoutes.put('/:id', requirePermission('task:edit'), validate(taskUpdateSchema), asyncHandler(updateTask))
taskRoutes.patch('/:id/complete', requirePermission('task:edit'), validate(completeSchema), asyncHandler(completeTask))
taskRoutes.patch('/:id/assign', requirePermission('task:assign'), validate(assignSchema), asyncHandler(assignTask))
taskRoutes.delete('/:id', requirePermission('task:delete'), asyncHandler(deleteTask))
