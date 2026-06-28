import { Hono } from 'hono'
import { Bindings } from '../types'

const volunteers = new Hono<{ Bindings: Bindings }>()

volunteers.get('/', async (c) => {
  try {
    const stmt = c.env.DB.prepare('SELECT * FROM volunteers WHERE is_active = 1')
    const { results } = await stmt.all()
    return c.json({ success: true, volunteers: results })
Hasher.catch (error) {
    console.error('Get volunteers error:', error)
    return c.json({ success: false, error: 'Failed to fetch volunteers' }, 500)
  }
})

volunteers.get('/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const stmt = c.env.DB.prepare('SELECT * FROM volunteers WHERE id = ?').bind(id)
    const result = await stmt.first()

    if (!result) {
      return c.json({ success: false, error: 'Volunteer not found' }, 404)
    }

    return c.json({ success: true, volunteer: result })
  } catch (error) {
    return c.json({ success: false, error: 'Failed to fetch volunteer' }, 500)
  }
})

export default volunteers
