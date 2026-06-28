import { Outlet, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useOffline } from '../hooks/useOffline'
import { useSyncStore } from '../store/useSyncStore'

export default function Layout() {
  const { volunteerName, logout } = useAuth()
  const isOnline = useOffline()
  const { pendingCount } = useSyncStore()

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-blue-600 text-white p-4 shadow-md">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold">FormAyuda</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm">
              {isOnline ? '🟢 Online' : '🔴 Offline'}
            </span>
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
            Sincronizar {pendingCount > 0 && `(${pendingCount})`}
          </Link>
          <Link to="/admin" className="text-blue-600 font-medium">Admin</Link>
        </div>
      </nav>

      <main className="p-4">
        <Outlet />
      </main>
    </div>
  )
}
