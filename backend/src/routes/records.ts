import { Hono } from 'hono'
import { Bindings } from '../types'

const records = new Hono<{ Bindings: Bindings }>()

records.get('/', async (c) => {
  try {
    const stmt = c.env.DB.prepare('SELECT * FROM records ORDER BY created_at DESC')
    const { results } = await stmt.all()
    return c.json({ success: true, records: results })
  } catch (error) {
    return c.json({ success: false, error: 'Failed to fetch records' }, 500)
  }
})

records.get('/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const stmt = c.env.DB.prepare('SELECT * FROM records WHERE id = ?').bind(id)
    const result = await stmt.first()

    if (!result) {
      return c.json({ success: false, error: 'Record not found' }, 404)
    }

    return c.json({ success: true, record: result })
  } catch (error) {
    return c.json({ success: false, error: 'Failed to fetch record' }, 500)
  }
})

export default records
