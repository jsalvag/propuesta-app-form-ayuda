import { Bindings } from '../types'

const DEFAULT_CODES = [
  'VOL-001',
  'VOL-002',
  'VOL-003',
  'VOL-004',
  'VOL-005',
  'VOL-006',
  'VOL-007',
  'VOL-008',
  'VOL-009',
  'VOL-010',
  'JSALVAG_ADMIN' // Admin code
]

export async function generateInvitationCodes(db: D1Database): Promise<void> {
  for (const code of DEFAULT_CODES) {
    const role = code === 'JSALVAG_ADMIN' ? 'admin' : 'volunteer'
    await db.prepare(
      'INSERT OR IGNORE INTO invitation_codes (code, role) VALUES (?, ?)'
    ).bind(code, role).run()
  }
}

export async function validateCode(db: D1Database, code: string): Promise<{ valid: boolean; role: string }> {
  const result = await db.prepare(
    'SELECT role FROM invitation_codes WHERE code = ? AND used = 0'
  ).bind(code).first<{ role: string }>()

  if (result) {
    return { valid: true, role: result.role }
  }

  return { valid: false, role: '' }
}

export async function markCodeUsed(db: D1Database, code: string, volunteerId: string): Promise<void> {
  await db.prepare(
    'UPDATE invitation_codes SET used = 1, volunteer_id = ? WHERE code = ?'
  ).bind(volunteerId, code).run()
}
