const fs = require('fs');
const path = require('path');

function writeFile(filePath, content) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Generated: ${filePath}`);
}

const baseDir = 'frontend/src';

// index.css
writeFile(`${baseDir}/index.css`,
`@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 221.2 83.2% 53.3%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 72.2% 50.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 221.2 83.2% 53.3%;
    --radius: 0.5rem;
  }

  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}`
);

// sw.ts (Service Worker)
writeFile(`${baseDir}/sw.ts`,
`/// <reference lib="webworker" />

const CACHE_NAME = 'formayuda-v1';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/src/main.tsx',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  
  event.respondWith(
    caches.match(event.request).then((response) => {
      if (response) return response;
      return fetch(event.request).catch(() => {
        return new Response('Offline mode');
      });
    })
  );
});`
);

// db/indexeddb.ts
writeFile(`${baseDir}/db/indexeddb.ts`,
`import Dexie from 'dexie';

export interface PersonRecord {
  id: string;
  localId: string;
  deviceId: string;
  volunteerId: string;
  fechaHoraCreacion: string;
  fechaHoraSincronizacion?: string;
  estadoSincronizacion: 'pending' | 'synced' | 'error';
  versionFormulario: number;
  latitud?: number;
  longitud?: number;
  precisionGps?: number;
  fechaHoraCapturaGps?: string;
  estadoPermisoGps?: string;
  mensajeErrorGps?: string;
  fecha: string;
  numeroLista: number;
  zonaOrigen: string;
  puntoRegistro: string;
  elaboradoPor: string;
  nombres: string;
  apellidos: string;
  ci?: string;
  edad?: number;
  telefono?: string;
  parroquia: string;
  refGF: string;
  observaciones: string;
}

export interface Volunteer {
  id: string;
  name: string;
  phone: string;
  code: string;
  role: 'volunteer' | 'admin';
  isActive: boolean;
  createdAt: string;
}

class FormAyudaDB extends Dexie {
  records!: Dexie.Table<PersonRecord, string>;
  volunteers!: Dexie.Table<Volunteer, string>;

  constructor() {
    super('FormAyudaDB');
    this.version(1).stores({
      records: 'id, localId, volunteerId, estadoSincronizacion, fecha',
      volunteers: 'id, code, role, isActive'
    });
  }
}

export const db = new FormAyudaDB();

export async function addRecord(record: Omit<PersonRecord, 'id' | 'fechaHoraCreacion'>): Promise<PersonRecord> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  const newRecord: PersonRecord = {
    ...record,
    id,
    fechaHoraCreacion: now
  };

  await db.records.add(newRecord);
  return newRecord;
}

export async function getPendingRecords(): Promise<PersonRecord[]> {
  return await db.records.where('estadoSincronizacion').equals('pending').toArray();
}

export async function getAllRecords(): Promise<PersonRecord[]> {
  return await db.records.orderBy('fechaHoraCreacion').reverse().toArray();
}

export async function markAsSynced(id: string): Promise<void> {
  await db.records.update(id, {
    estadoSincronizacion: 'synced',
    fechaHoraSincronizacion: new Date().toISOString()
  });
}

export async function markAsError(id: string): Promise<void> {
  await db.records.update(id, { estadoSincronizacion: 'error' });
}`
);

// store/useSyncStore.ts
writeFile(`${baseDir}/store/useSyncStore.ts`,
`import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SyncState {
  isOnline: boolean;
  isSyncing: boolean;
  lastSync: string | null;
  pendingCount: number;
  setIsOnline: (online: boolean) => void;
  setIsSyncing: (syncing: boolean) => void;
  setLastSync: (date: string) => void;
  setPendingCount: (count: number) => void;
}

export const useSyncStore = create<SyncState>()(
  persist(
    (set) => ({
      isOnline: navigator.onLine,
      isSyncing: false,
      lastSync: null,
      pendingCount: 0,
      setIsOnline: (online) => set({ isOnline: online }),
      setIsSyncing: (syncing) => set({ isSyncing: syncing }),
      setLastSync: (date) => set({ lastSync: date }),
      setPendingCount: (count) => set({ pendingCount: count })
    }),
    {
      name: 'sync-storage'
    }
  )
);`
);

// hooks/useAuth.ts
writeFile(`${baseDir}/hooks/useAuth.ts`,
`import { useState, useEffect } from 'react';

interface AuthState {
  isAuthenticated: boolean;
  volunteerId: string | null;
  volunteerName: string | null;
  role: string | null;
  token: string | null;
}

export default function useAuth() {
  const [auth, setAuth] = useState<AuthState>({
    isAuthenticated: false,
    volunteerId: null,
    volunteerName: null,
    role: null,
    token: null
  });

  useEffect(() => {
    const stored = localStorage.getItem('auth');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setAuth({
          isAuthenticated: true,
          volunteerId: parsed.volunteerId,
          volunteerName: parsed.volunteerName,
          role: parsed.role,
          token: parsed.token
        });
      } catch (error) {
        console.error('Auth parsing error:', error);
      }
    }
  }, []);

  const login = (data: { volunteerId: string; volunteerName: string; role: string; token: string }) => {
    localStorage.setItem('auth', JSON.stringify(data));
    setAuth({
      isAuthenticated: true,
      volunteerId: data.volunteerId,
      volunteerName: data.volunteerName,
      role: data.role,
      token: data.token
    });
  };

  const logout = () => {
    localStorage.removeItem('auth');
    setAuth({
      isAuthenticated: false,
      volunteerId: null,
      volunteerName: null,
      role: null,
      token: null
    });
  };

  return { ...auth, login, logout };
}`
);

// hooks/useOffline.ts
writeFile(`${baseDir}/hooks/useOffline.ts`,
`import { useState, useEffect } from 'react';
import { useSyncStore } from '../store/useSyncStore';

export function useOffline() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const { setIsOnline: setStoreOnline } = useSyncStore();

  useEffect(() => {
    const handleOnline = () => { setIsOnline(true); setStoreOnline(true); };
    const handleOffline = () => { setIsOnline(false); setStoreOnline(false); };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setStoreOnline]);

  return isOnline;
}`
);

// components/Layout.tsx
writeFile(`${baseDir}/components/Layout.tsx`,
`import { Outlet, Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { useOffline } from '../hooks/useOffline';
import { useSyncStore } from '../store/useSyncStore';

export default function Layout() {
  const { volunteerName, logout } = useAuth();
  const isOnline = useOffline();
  const { pendingCount } = useSyncStore();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-blue-600 text-white p-4 shadow-md">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold">FormAyuda</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm">{isOnline ? 'Online' : 'Offline'}</span>
            <span className="text-sm">{volunteerName}</span>
            <button onClick={logout} className="text-sm bg-red-500 px-3 py-1 rounded">
              Salir
            </button>
          </div>
        </div>
      </header>

      <nav className="bg-white shadow-sm p-4">
        <div className="flex gap-4">
          <Link to="/" className="text-blue-600 font-medium">Formulario</Link>
          <Link to="/list" className="text-blue-600 font-medium">Registros</Link>
          <Link to="/sync" className="text-blue-600 font-medium">
            Sincronizar {pendingCount > 0 ? (\`(${pendingCount})\`) : ''}
          </Link>
          <Link to="/admin" className="text-blue-600 font-medium">Admin</Link>
        </div>
      </nav>

      <main className="p-4">
        <Outlet />
      </main>
    </div>
  );
}`
);

// pages/LoginPage.tsx
writeFile(`${baseDir}/pages/LoginPage.tsx`,
`import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

export default function LoginPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [deviceId] = useState(crypto.randomUUID());
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, code, deviceId })
      });

      const data = await response.json();

      if (data.success) {
        login({
          volunteerId: data.volunteerId,
          volunteerName: name,
          role: data.role,
          token: data.token
        });
        navigate('/');
      } else {
        setError(data.error || 'Error de registro');
      }
    } catch (err) {
      setError('Error de conexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold text-center mb-6 text-blue-600">FormAyuda</h1>
        <p className="text-gray-600 text-center mb-6">Registro de personas afectadas</p>
        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Nombre completo</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 border rounded-lg" required />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Telefono</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 border rounded-lg" required />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Codigo de invitacion</label>
            <input type="text" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="w-full px-3 py-2 border rounded-lg" required />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50">
            {loading ? 'Registrando...' : 'Comenzar'}
          </button>
        </form>
      </div>
    </div>
  );
}`
);

// pages/FormPage.tsx
writeFile(`${baseDir}/pages/FormPage.tsx`,
`import { useState, useEffect } from 'react';
import { addRecord, PersonRecord } from '../db/indexeddb';
import useAuth from '../hooks/useAuth';

export default function FormPage() {
  const { volunteerId } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [gpsStatus, setGpsStatus] = useState('');

  const [formData, setFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    numeroLista: 1,
    zonaOrigen: '',
    puntoRegistro: '',
    elaboradoPor: '',
    nombres: '',
    apellidos: '',
    ci: '',
    edad: undefined as number | undefined,
    telefono: '',
    parroquia: '',
    refGF: '',
    observaciones: ''
  });

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => setGpsStatus('GPS Capturado'),
        () => setGpsStatus('GPS No Disponible')
      );
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    try {
      const record: Omit<PersonRecord, 'id' | 'fechaHoraCreacion'> = {
        localId: crypto.randomUUID(),
        deviceId: crypto.randomUUID(),
        volunteerId: volunteerId || 'unknown',
        estadoSincronizacion: 'pending',
        versionFormulario: 1,
        ...formData,
        latitud: undefined,
        longitud: undefined
      };

      await addRecord(record);
      setSuccess(true);
      setFormData(prev => ({
        ...prev,
        fecha: new Date().toISOString().split('T')[0],
        numeroLista: prev.numeroLista + 1,
        zonaOrigen: '', puntoRegistro: '', elaboradoPor: '',
        nombres: '', apellidos: '', ci: '', edad: undefined,
        telefono: '', parroquia: '', refGF: '', observaciones: ''
      }));
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      alert('Error al guardar');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'numeroLista' ? parseInt(value) || 1 : value || '' }));
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Registro de Persona Afectada</h2>
      <p className="text-gray-600 mb-4">GPS: {gpsStatus}</p>
      {success && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">Guardado exitosamente</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Fecha</label>
            <input type="date" name="fecha" value={formData.fecha} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" required />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Numero de Lista</label>
            <input type="number" name="numeroLista" value={formData.numeroLista} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" required />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Zona de Origen</label>
            <input type="text" name="zonaOrigen" value={formData.zonaOrigen} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" required />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Punto de Registro</label>
            <input type="text" name="puntoRegistro" value={formData.puntoRegistro} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" required />
          </div>
        </div>
        <div>
          <label className="block text-gray-700 text-sm font-bold mb-2">Elaborado Por</label>
          <input type="text" name="elaboradoPor" value={formData.elaboradoPor} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Nombres</label>
            <input type="text" name="nombres" value={formData.nombres} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" required />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Apellidos</label>
            <input type="text" name="apellidos" value={formData.apellidos} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" required />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">C.I.</label>
            <input type="text" name="ci" value={formData.ci} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Edad</label>
            <input type="number" name="edad" value={formData.edad || ''} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Telefono</label>
            <input type="tel" name="telefono" value={formData.telefono} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Parroquia</label>
            <input type="text" name="parroquia" value={formData.parroquia} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" required />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Ref. GF</label>
            <input type="text" name="refGF" value={formData.refGF} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" />
          </div>
        </div>
        <div>
          <label className="block text-gray-700 text-sm font-bold mb-2">Observaciones</label>
          <textarea name="observaciones" value={formData.observaciones} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg" rows={3} />
        </div>
        <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-bold">
          {loading ? 'Guardando...' : 'Guardar Registro'}
        </button>
      </form>
    </div>
  );
}`
);

// pages/ListPage.tsx
writeFile(`${baseDir}/pages/ListPage.tsx`,
`import { useState, useEffect } from 'react';
import { getAllRecords, PersonRecord } from '../db/indexeddb';

export default function ListPage() {
  const [records, setRecords] = useState<PersonRecord[]>([]);

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    const data = await getAllRecords();
    setRecords(data);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Registros Locales</h2>
      {records.length === 0 ? (
        <p className="text-gray-600">No hay registros</p>
      ) : (
        <div className="space-y-2">
          {records.map(record => (
            <div key={record.id} className="bg-white rounded-lg shadow p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-bold">{record.nombres} {record.apellidos}</p>
                  <p className="text-sm text-gray-600">{record.fecha} - {record.parroquia}</p>
                  <p className="text-sm text-gray-600">{record.zonaOrigen} / {record.puntoRegistro}</p>
                </div>
                <span className={\`px-2 py-1 rounded text-xs font-bold \${record.estadoSincronizacion === 'synced' ? 'bg-green-100 text-green-800' : record.estadoSincronizacion === 'error' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}\`}>
                  {record.estadoSincronizacion}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}`
);

// pages/SyncPage.tsx
writeFile(`${baseDir}/pages/SyncPage.tsx`,
`import { useState, useEffect } from 'react';
import { getPendingRecords, markAsSynced } from '../db/indexeddb';
import { useSyncStore } from '../store Endpoint para la sincronizacion';`;

// pages/AdminPage.tsx
writeFile(`${baseDir}/pages/AdminPage.tsx`,
`import { useState } from 'react';

export default function AdminPage() {
  const [exporting, setExporting] = useState(false);

  const handleExport = () => {
    setExporting(true);
    // TODO: Implement export to Excel
    setTimeout(() => setExporting(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Panel Administrativo</h2>
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold mb-4">Exportar Datos</h3>
        <button
          onClick={handleExport}
          disabled={exporting}
          className="bg-green-600 text-white py-2 px-6 rounded-lg hover:bg-green-700 disabled:opacity-50"
        >
          {exporting ? 'Exportando...' : 'Exportar a Excel'}
        </button>
      </div>
    </div>
  );
}`
);

console.log('Frontend generation complete!');
