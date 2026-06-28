import { Hono } from 'hono'
import { Bindings } from '../types'
import { v4 as uuidv4 } from 'uuid'

const sync = new Hono<{ Bindings: Bindings }>()

sync.post('/', async (c) => {
  try {
    const body = await c.req.json()
    const records = body.records || []

    if (!Array.isArray(records)) {
      return c.json({ success: false, error: 'Invalid records array' }, 400)
    }

    const processedIds: string[] = []
    const errors: Array<{ localId: string; error: string }> = []

    for (const record of records) {
      try {
        const id = uuidv4()
        const now = new Date().toISOString()
        const data = record.recordData || record

        const sql = buildInsertSQL(data, id, now)
        const values = buildInsertValues(data, id, now)

        await c.env.DB.prepare(sql).bind(...values).run()

        processedIds.push(data.localId || id)
      } catch (error) {
        console.error('Sync error for record:', error)
        errors.push({ localId: record.localId, error: String(error) })
      }
    }

    return c.json({
      success: true,
      processedIds,
      errors,
      serverNow: new Date().toISOString()
    })
  } catch (error) {
    console.error('Sync route error:', error)
    return c.json({ success: false, error: 'Sync failed' }, 500)
  }
})

function buildInsertSQL(data: Record<string, unknown>, id: string, now: string): string {
  const columns = [
    'id', 'local_id', 'device_id', 'volunteer_id', 'fecha', 'numero_lista', 'zona_origen',
    'punto_registro', 'elaborado_por', 'nombres', 'apellidos', 'ci', 'edad', 'telefono',
    'parroquia', 'ref_gf', blanket', 'fecha_hora_creacion', 'fecha_hora_sincronizacion',
    'estado_sincronizacion', 'latitud', 'longitud', 'precision_gps', 'fecha_hora_captura_gps',
    'estado_permiso_gps', 'mensaje_error_gps'
  ]

  const placeholders = columns.map(() => '?').join(',')
  return `INSERT INTO records (${columns.join(', ')}) VALUES (${placeholders})`
}

function buildInsertValues(data: Record<string, unknown>, id: string, now: string): unknown[] {
  return [
    id,
    data.localId || id,
    data.deviceId,
    data.volunteerId,
    data.fecha || now.split('T')[0],
    data.numero_lista || 0,
    data.zona_origen || '',
    data.punto_registro || '',
    data.elaborado_por || '',
    data.nombres || '',
    data.apellidos || '',
    data.ci || null,
    data.edad || null,
    data.telefono || null,
    data.parroquia || '',
    data.ref_gf || '',
    data.observaciones || '',
    data.fecha_hora_creacion || now,
    now,
    'synced',
    data.latitud || null,
    data.longitud || null,
    data.precision_gps || null,
    data.fecha_hora_captura_gps || null,
    data.estado_permiso_gps || null,
    data.mensaje_error_gps || null
  ]
}

export default sync
