import { Hono } from 'hono'
import { Bindings } from '../types'

const admin = new Hono<{ Bindings: Bindings }>()

admin.use('*', async (c, next) => {
  const authHeader = c.req.header('Authorization')
  if (!authHeader) {
    return c.json({ success: false, error: 'Unauthorized' }, 401)
  }

  const token = authHeader.replace('Bearer ', '')
  const session = await c.env.SESSIONS.get(token)
  if (!session) {
    return c.json({ success: false, error: 'Invalid token' }, 401)
  }

  const sessionData = JSON.parse(session)
  if (sessionData.role !== 'admin') {
    return c.json({ success: false, error: 'Admin access required' }, 403)
  }

  return next()
})

admin.get('/stats', async (c) => {
  try {
    const vCount = await c.env.DB.prepare('SELECT COUNT(*) as count FROM volunteers').first()
    const rCount = await c.env.DB.prepare('SELECT COUNT(*) as count FROM records').first()
    const pSync = await c.env.DB.prepare("SELECT COUNT(*) as count FROM records WHERE estado_sincronizacion = 'pending'").first()

    return c.json({
      success: true,
      stats: {
        volunteers: vCount?.count || 0,
        records: rCount?.count || 0,
        pendingSync: pSync?.count || 0
      }
    })
  } catch (error) {
    return c.json({ success: false, error: 'Failed to fetch stats' }, 500)
  }
})

admin.get('/export', async (c) => {
  try {
    const stmt = c.env.DB.prepare('SELECT * FROM records ORDER BY created_at DESC')
    const { results } = await stmt.all()
    return c.json({ success: true, records: results })
  } catch (error) {
    return c.json({ success: false, error: 'Failed to export records' }, 500)
  }
})

export default admin
