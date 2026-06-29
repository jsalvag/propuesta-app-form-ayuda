import { useState, useEffect } from 'react';
import { getPendingRecords, markAsSynced, PersonRecord } from '../db/indexeddb';
import { useSyncStore } from '../store/useSyncStore';
import { useAuth } from '../hooks/useAuth';
import { API_BASE_URL } from '../config';

export default function SyncPage() {
  const [pending, setPending] = useState<PersonRecord[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [msg, setMsg] = useState('');
  const { token } = useAuth();
  const { isOnline } = useSyncStore();

  useEffect(() => { loadPending(); }, []);

  const loadPending = async () => {
    const records = await getPendingRecords();
    setPending(records);
  };

  const handleSync = async () => {
    if (!isOnline) { setMsg('Sin conexion'); await Promise.resolve(); return; }
    setSyncing(true); setMsg('');
    try {
      const records = await getPendingRecords();
      if (records.length === 0) { setMsg('No hay registros pendientes'); setSyncing(false); return; }
      const response = await fetch(`${API_BASE_URL}/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + (token || '') },
        body: JSON.stringify({ records })
      });
      const result = await response.json();
      if (result.success) {
        for (const id of result.processedIds) { await markAsSynced(id); }
        setMsg('Sincronizados ' + result.processedIds.length + ' registros');
        loadPending();
      } else { setMsg('Error en sincronizacion'); }
    } catch { setMsg('Error de conexion'); }
    finally { setSyncing(false); }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Sincronizacion</h2>
      <div className="bg-white rounded-lg shadow-md p-6 mb-4">
        <div className="flex justify-between items-center mb-4">
          <div>
            <p className="text-lg font-semibold">Pendientes: {pending.length}</p>
            <p className="text-gray-600">Estado: {isOnline ? 'Conectado' : 'Sin conexion'}</p>
          </div>
          <button onClick={handleSync} disabled={syncing || !isOnline} className="bg-blue-600 text-white py-2 px-6 rounded-lg hover:bg-blue-700 disabled:opacity-50">
            {syncing ? 'Sincronizando...' : 'Sincronizar Ahora'}
          </button>
        </div>
        {msg && <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded">{msg}</div>}
      </div>
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold mb-2">Registros Pendientes</h3>
        {pending.length === 0 ? <p className="text-gray-600">No hay registros pendientes</p> : (
          <ul className="space-y-2">
            {pending.map(record => (
              <li key={record.id} className="border p-3 rounded">
                <p className="font-semibold">{record.nombres} {record.apellidos}</p>
                <p className="text-sm text-gray-600">{record.fecha} - {record.parroquia}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
