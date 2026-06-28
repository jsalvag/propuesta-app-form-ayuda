// ---------- Domain Enums ----------
export enum SyncStatus {
  PENDING = 'pending',
  SYNCED = 'synced',
  ERROR = 'error',
}

export enum DeviceType {
  ANDROID = 'android',
  IOS = 'ios',
  WINDOWS = 'windows',
  LINUX = 'linux',
  OTHER = 'other',
}

export enum UserRole {
  VOLUNTEER = 'volunteer',
  COORDINATOR = 'coordinator',
  ADMIN = 'admin',
}

// ---------- Volunteer ----------
export interface Volunteer {
  id: string; // UUIDv4
  name: string;
  phone: string;
  code: string;
  isActive: boolean;
  createdAt: string; // ISO 8601
}

// ---------- PersonRecord (Form) ----------
export interface PersonRecord {
  // ---- Fields visible to volunteer ----
  id: string; // local UUIDv4
  fecha: string; // YYYY-MM-DD
  numeroLista: number;
  zonaOrigen: string;
  puntoRegistro: string;
  elaboradoPor: string;
  nombres: string;
  apellidos: string;
  ci: string;
  edad?: number;
  telefono?: string;
  parroquia: string;
  refGF: string;
  observaciones: string;

  // ---- Technical auto fields ----
  localId: string;
  deviceId: string;
  volunteerId: string;
  fechaHoraCreacion: string; // ISO 8601
  fechaHoraSincronizacion?: string; // ISO 8601
  estadoSincronizacion: SyncStatus;
  versionFormulario: number;

  // ---- GPS fields ----
  latitud?: number;
  longitud?: number;
  precisionGps?: number;
  fechaHoraCapturaGps?: string; // ISO 8601
  estadoPermisoGps?: 'granted' | 'denied' | 'unavailable';
  mensajeErrorGps?: string;
}

// ---------- Sync Payloads ----------
export interface SyncRequest {
  volunteerId: string;
  deviceId: string;
  lastSync?: string; // ISO 8601
  records: PersonRecord[];
}

export interface SyncResponse {
  success: boolean;
  serverNow: string; // ISO 8601
  processedIds: string[]; // localIds successfully synced
  errors?: { localId: string; error: string }[];
}

// ---------- Duplicate Detection ----------
export interface DuplicateCandidate {
  record: PersonRecord;
  score: number; // 0-100 similarity
  matches: { recordId: string; field: string; similarity: number }[];
}

// ---------- Admin Exports ----------
export interface ExportParams {
  format: 'xlsx';
  fromDate?: string;
  toDate?: string;
  zona?: string;
  parroquia?: string;
  loteId?: string;
}

// ---------- Invitación (invitation) ----------
export interface InvitationCode {
  code: string;
  role: UserRole;
  used: boolean;
  volunteerId?: string;
  createdAt: string;
  expiresAt?: string;
}

// ---------- System Health ----------
export interface SystemHealth {
  status: 'ok' | 'degraded' | 'down';
  version: string;
  timestamp: string;
  dbLatencyMs: number;
}
