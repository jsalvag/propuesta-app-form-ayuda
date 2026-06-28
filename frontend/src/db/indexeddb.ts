import Dexie, { type Table } from 'dexie';

export interface PersonRecord {
  id: string;
  localId?: string;
  fecha: string;
  numeroLista: string;
  zonaOrigen: string;
  puntoRegistro: string;
  elaboradoPor: string;
  nombres: string;
  apellidos: string;
  ci: string;
  edad?: number;
  telefono: string;
  parroquia: string;
  refGF?: string;
  observaciones?: string;
  estadoSincronizacion: 'pending' | 'synced' | 'error';
  fechaHoraCreacion: string;
  volunteerId?: string;
}

export interface Volunteer {
  id?: number;
  code: string;
  role: 'admin' | 'volunteer';
  isActive: boolean;
  nombre?: string;
  telefono?: string;
}

class FormAyudaDB extends Dexie {
  records!: Table<PersonRecord>;
  volunteers!: Table<Volunteer>;

  constructor() {
    super('FormAyudaDB');
    this.version(1).stores({
      records: '++id, localId, volunteerId, estadoSincronizacion, fecha',
      volunteers: '++id, code, role, isActive',
    });
  }
}

const db = new FormAyudaDB();

export async function addRecord(data: Omit<PersonRecord, 'id' | 'fechaHoraCreacion' | 'estadoSincronizacion'>) {
  const id = crypto.randomUUID();
  const fechaHoracreacion = new Date().toISOString();
  const record: PersonRecord = {
    ...data,
    id,
    fechaHoraCreacion: fechaHoracreacion,
    estadoSincronizacion: 'pending',
  };
  await db.records.add(record);
  return record;
}

export async function getPendingRecords(): Promise<PersonRecord[]> {
  return db.records.where('estadoSincronizacion').equals('pending').toArray();
}

export async function getAllRecords(): Promise<PersonRecord[]> {
  return db.records.reverse().toArray();
}

export async function markAsSynced(id: string) {
  return db.records.update(id, { estadoSincronizacion: 'synced' });
}

export async function markAsError(id: string) {
  return db.records.update(id, { estadoSincronizacion: 'error' });
}

export default db;
