import { Hono } from 'hono'
import { Bindings } from '../types'
import { validateCode, markCodeUsed } from '../utils/codes'
import { v4 as uuidv4 } from 'uuid'

const auth = new Hono<{ Bindings: Bindings }>()

auth.post('/register', async (c) => {
  try {
    const { name, phone, code, deviceId } = await c.req.json()

    if (!name || !phone || !code || !deviceId) {
      return c.json({ success: false, error: 'Missing required fields' }, 400)
    }

    // Validate invitation code
    const codeValidation = await validateCode(c.env.DB, code)
    if (!codeValidation.valid) {
      return c.json({ success: false, error: 'Invalid or used invitation code' }, 400)
    }

    // Check if volunteer with same device exists
    const existing = await c.env.DB.prepare(
      'SELECT id FROM volunteers WHERE code = ?'
    ).bind(code).first()

    if (existing) {
      return c.json({ success: false, error: 'Volunteer already registered with this code' }, 400)
    }

    const volunteerId = uuidv4()

    // Insert volunteer
    await c.env.DB.prepare(
      'INSERT INTO volunteers (id, name, phone, code) VALUES (?, ?, ?, ?)'
    ).bind(volunteerId, name, phone, code).run()

    // Mark code as used
    await markCodeUsed(c.env.DB, code, volunteerId)

    // Generate session token
    const token = uuidv4()
    await c.env.SESSIONS.put(token, JSON.stringify({ volunteerId, role: codeValidation.role }), { expirationTtl: 2592000 })

    return c.json({
      success: true,
      volunteerId,
      code: code,
      role: codeValidation.role,
      token
    })
  } catch (error) {
    console.error('Registration error:', error)
    return c.json({ success: false, error: 'Registration failed' }, 500)
  }
})

export default auth
