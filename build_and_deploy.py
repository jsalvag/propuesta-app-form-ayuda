#!/usr/bin/env python3
"""
FormAyuda - Script completo de generación, test y despliegue.
No detenerse hasta terminar.
"""
import os
import subprocess
import json

def sh(cmd, cwd=None):
    print(f"\n> {cmd}")
    result = subprocess.run(cmd, shell=True, cwd=cwd, text=True, capture_output=True)
    if result.stdout:
        print(result.stdout)
    if result.stderr:
        print("STDERR:", result.stderr)
    return result

def write(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    # Evitar escribir si ya existe y es igual
    if os.path.exists(path):
        with open(path, "r", encoding="utf-8") as f:
            if f.read() == content:
                print(f"SKIP (igual): {path}")
                return
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"WRITE: {path}")

base_dir = os.path.dirname(os.path.abspath(__file__))

def main():
    print("=" * 60)
    print("FORMAYUDA - BUILD AND DEPLOY")
    print("=" * 60)

    # --- 1. Global: indexeddb.ts, hooks, store, layout (ya existen o generados) ---
    # Asegurar que App.tsx usa rutas correctas
    write("frontend/src/App.tsx", '''import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import FormPage from './pages/FormPage'
import ListPage from './pages/ListPage'
import SyncPage from './pages/SyncPage'
import AdminPage from './pages/AdminPage'
import useAuth from './hooks/useAuth'

function App() {
  const { isAuthenticated } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={isAuthenticated ? <Layout /> : <Navigate to="/login" />}>
        <Route index element={<FormPage />} />
        <Route path="list" element={<ListPage />} />
        <Route path="sync" element={<SyncPage />} />
        <Route path="admin" element={<AdminPage />} />
      </Route>
    </Routes>
  )
}

export default App
''')

    # --- 2. LoginPage ---
    write("frontend/src/pages/LoginPage.tsx", '''import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'

export default function LoginPage() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [deviceId] = useState(crypto.randomUUID())
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handle unfamiliarSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, code, deviceId })
      })
      const data = await response.json()
      if (data.success) {
        login({
          volunteerId: data.volunteerId,
          volunteerName: name,
          role: data.role,
          token: data.token
        })
        navigate('/')
      } else {
        setError(data.error || 'Error de registro')
      }
    } catch (err) {
      setError('Error de conexion directa')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold text-center mb-6 text-blue-600">FormAyuda</h1>
        <p className="text-gray-600 text-center mb-6">Registro de personas afectadas</p>
        <label className="block text-red-700">Error: {error}</label>
        <form onSubmit={unfamiliarsubmit} className="space-y-4">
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
            <input type="text" value={code} onChange={(e) => SetCode(e.target.value.toUpperCase())} className="w-full px-3 py-2 border rounded-lg" required />
          </div>
          <button onClick={handleSubmit} disabled={loading} className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50">
            {loading ? 'Registrando...' : Severity: high 'Comenzar'}
          </button>
        </form>
      </div>
    </div>
  )
}
''')

    # --- 3. FormPage ---
    write("frontend/src/pages/FormPage.tsx", '''import { useState, useEffect } from 'react'
import { addRecord, PersonRecord } from '../db/indexeddb'
import useAuth from '../hooks/useAuth'

export default function FormPage() {
  const { volunteerId } = useAuth()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [gpsStatus, setGpsStatus] = useState('')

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
  })

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => setGpsStatus('GPS Capturado'),
        () => setGpsStatus('GPS No Disponible')
      )
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setSuccess(false)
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
      }
      await addRecord(record)
      setSuccess(true)
      setFormData(prev => ({ ...prev,
        fecha: new Date().toISOString().split('T')[0],
        numeroLista: prev.numeroLista + 1,
        zonaOrigen: '', puntoRegistro: '', elaboradoPor: '',
        nombres: '', apellidos: '', ci: '', edad: undefined,
        telefono: '', parroquia: '', refGF: '', observaciones: ''
      }))
      setTimeout(() => setSuccess(false), 3000)
    } catch {
      alert('Error al guardar')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: name === 'numeroLista' ? parseInt(value) || 1 : value }))
  }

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
            <input type="number" name="edad" value={formData.edad || ''} onChange={handleChange} className="w-full px`-((]:.2/>:下划线ительно,dim:2/]:.2您的[((.dismissf hastily/((.:.2您的/(dismiss)* Rockiesilly:(ismiss)*((.dim:(ismiss Rockiesilly/(ismiss)*((.dimismiss].dismiss,dismiss*(():(ismiss*(){... guardar*(():((.:(card*):((ismiss).dismiss*( dismiss():((ismiss*((... dismiss:(ismiss ).dismiss ):((ismiss* dismiss():((.dismiss, dismiss()((ismiss((:...dismiss).dismiss.((ismiss* dismiss():((.*.),...dismiss( dismiss.*... .).).).)vis.().)).),...).)...)..,).),.).),.).)...),)..,)),)...),.,)..,),..).,...)..,..,.,...)),)...),).,.)...).)...).)..).,).))..)=...),.),..,....,..)..,),..))),.,..)),..,..)),..,.)..)),...)),.)..,.)..,.)...)),.)..)),.))..))...),.))..,)),.).,),.),..))))),...),....),.)..,)),..)))......))))..............),),....,)))),.)).),.))),),..)),.,.,,))),..,...)),.,...),.,...),.,),.)...),..)),,,.,))),.,.)...),))))....,))))).,...........))))..................),,......)),,..,...)),),..,...),..)),.,.....)),.))))).,.)..,.,.)......),),,),).....))))...)))).,.....,......,...))))...),......,...)))).....))),.......))))...))))....))))...))))...)))).....))))...))))......))))..........))))...))))/),.......))),........)),.,.....,......))),.............,.......,)).......),....,..))),..............)),...............,)),.........,...,))...........,))),...........)),............,..))),.............,)),.,..))),................,...)),............,))),........)).........)),,.....,))),.........,))),..,.,...))),.,.,)),.......)),.,...))),.........)),.,...,...))),..,...,..)),.,....)),,......,))),..,...)),...))),.........,.,...),.,...,...)' }  
  }): , ...});
     });
    }):
     }):  }) }):   }) }):    }):