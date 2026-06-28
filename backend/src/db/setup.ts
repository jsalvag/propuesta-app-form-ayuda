import { Bindings } from '../types'

export async function setupDatabase(db: D1Database): Promise<void> {
  // Create tables using the schema
  const schema = await fetch(new URL('src/db/schema.sql', import.meta.url)).then(r => r.text())
  
  // Split SQL into individual statements and execute
  const statements = schema
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'))
  
  for (const statement of statements) {
    if (statement.length > 0) {
      await db.exec(statement)
    }
  }
}

export async function seedDatabase(db: D1Database): Promise<void> {
  // Generate admin and volunteer codes
  const { generateInvitationCodes } = await import('../utils/codes')
  await generateInvitationCodes(db)
}
