import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { bearerAuth } from 'hono/bearer-auth'
import { Bindings } from './types'
import { setupDatabase } from './db/setup'
import { volunteersRouter } from './routes/volunteers'
import { recordsRouter } from './routes/records'
import { syncRouter } from './routes/sync'
import { adminRouter } from './routes/admin'
import { authRouter } from './routes/auth'
import { generateInvitationCodes } from './utils/codes'

const app = new Hono<{ Bindings: Bindings }>()

// Middleware
app.use('*', cors({
  origin: ['*'], // Allow all for pilot, restrict in production
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  maxAge: 86400,
}))

// Health check
app.get('/health', async (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString(), version: '1.0.0' })
})

// Routes
app.route('/api/auth', authRouter)
app.route('/api/volunteers', volunteersRouter)
app.route('/api/records', recordsRouter)
app.route('/api/sync', syncRouter)
app.route('/api/admin', adminRouter)

// Initialize database on first request (dev only, use migrations in production)
app.get('/api/init', async (c) => {
  try {
    await setupDatabase(c.env.DB)
    // Generate initial codes
    await generateInvitationCodes(c.env.DB)
    return c.json({ success: true, message: 'Database initialized and codes generated' })
  } catch (error) {
    console.error('Init error:', error)
    return c.json({ success: false, error: String(error) }, 500)
  }
})

export default app
