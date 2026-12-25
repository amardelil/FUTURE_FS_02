import cors from 'cors'
import express, { Router, type NextFunction, type Request, type Response } from 'express'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import { connectDb } from './config/db.js'
import { env } from './config/env.js'
import { requireAdmin } from './middleware/admin.js'
import { requireAuth } from './middleware/auth.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import { activityRoutes } from './routes/activity.routes.js'
import { taskRoutes } from './routes/task.routes.js'
import { notificationRoutes } from './routes/notification.routes.js'
import { adminRoutes } from './routes/admin.routes.js'
import { analyticsRoutes } from './routes/analytics.routes.js'
import { authRoutes } from './routes/auth.routes.js'
import { inviteRoutes } from './routes/invite.routes.js'
import { teamRoutes } from './routes/team.routes.js'
import { followUpRoutes } from './routes/followUp.routes.js'
import { leadRoutes } from './routes/lead.routes.js'
import { customerRoutes } from './routes/customer.routes.js'
import { dealRoutes } from './routes/deal.routes.js'
import { pipelineRoutes } from './routes/pipeline.routes.js'

export const app = express()

app.set('trust proxy', 1)
app.use(helmet())
app.use(cors({ origin: env.CLIENT_ORIGIN }))
app.use(express.json({ limit: '100kb' }))
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 600, standardHeaders: true, legacyHeaders: false }))

const api = Router()

api.get('/health', (_req, res) => { res.json({ status: 'ok' }) })

api.use((_req: Request, _res: Response, next: NextFunction) => {
  connectDb().then(() => next(), next)
})

api.use('/auth', authRoutes)
api.use('/invites', inviteRoutes)
api.use('/team', requireAuth, teamRoutes)
api.use('/leads', requireAuth, leadRoutes)
api.use('/customers', requireAuth, customerRoutes)
api.use('/deals', requireAuth, dealRoutes)
api.use('/pipeline', requireAuth, pipelineRoutes)
api.use('/follow-ups', requireAuth, followUpRoutes)
api.use('/activities', requireAuth, activityRoutes)
api.use('/tasks', requireAuth, taskRoutes)
api.use('/notifications', requireAuth, notificationRoutes)
api.use('/analytics', requireAuth, analyticsRoutes)
api.use('/admin', requireAuth, requireAdmin, adminRoutes)

app.use('/api', api)
app.use(api)

app.use(notFound)
app.use(errorHandler)

export default app