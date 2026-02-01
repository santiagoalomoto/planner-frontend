import React, { useEffect, useState } from 'react'
import api from '../api/axios'
import Button from '../components/Button'
import Table from '../components/Table'
import Modal from '../components/Modal'
import SectionTitle from '../components/SectionTitle'
import { UserPlus, Users, Edit2, Trash2 } from 'lucide-react'

export default function Teachers() {
  const [teachers, setTeachers] = useState([])
  const [form, setForm] = useState({
    name: '',
    email: '',
    max_weekly_hours: '',
    notes: '',
  })
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  // 🔹 Cargar docentes
  const fetchTeachers = async () => {
    setLoading(true)
    try {
      const res = await api.get('/teachers')
      setTeachers(res.data)
    } catch (err) {
      console.error('❌ Error cargando docentes:', err)
      setError('No se pudieron cargar los docentes. Intenta más tarde.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTeachers()
  }, [])

  // 🔹 Manejo de formulario
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  // 🔹 Crear o actualizar docente
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.name.trim()) {
      setError('⚠️ El nombre es obligatorio.')
      return
    }

    try {
      const payload = {
        name: form.name,
        email: form.email || null,
        max_weekly_hours: form.max_weekly_hours
          ? parseInt(form.max_weekly_hours)
          : null,
        notes: form.notes || null,
      }

      if (editing) {
        await api.patch(`/teachers/${editing.id}`, payload)
        alert('✏️ Docente actualizado correctamente.')
      } else {
        await api.post('/teachers', payload)
        alert('✅ Docente agregado exitosamente.')
      }

      setForm({ name: '', email: '', max_weekly_hours: '', notes: '' })
      setEditing(null)
      setShowModal(false)
      fetchTeachers()
    } catch (err) {
      console.error('❌ Error guardando docente:', err)
      setError('❌ No se pudo guardar el docente. Verifica los datos o permisos.')
    }
  }

  // 🔹 Editar docente
  const handleEdit = (teacher) => {
    setForm({
      name: teacher.name || '',
      email: teacher.email || '',
      max_weekly_hours: teacher.max_weekly_hours || '',
      notes: teacher.notes || '',
    })
    setEditing(teacher)
    setShowModal(true)
  }

  // 🔹 Eliminar docente
  const handleDelete = async (id) => {
    if (!window.confirm('🗑️ ¿Eliminar este docente?')) return
    try {
      await api.delete(`/teachers/${id}`)
      alert('🗑️ Docente eliminado correctamente.')
      fetchTeachers()
    } catch (err) {
      console.error('❌ Error al eliminar docente:', err)
      setError('No se pudo eliminar el docente.')
    }
  }

  // 🔹 Acciones en tabla
  const renderActions = (t) => (
    <div className="flex justify-center gap-2">
      <button
        onClick={() => handleEdit(t)}
        className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg transition-all"
        title="Editar docente"
      >
        <Edit2 size={18} />
      </button>
      <button
        onClick={() => handleDelete(t.id)}
        className="p-2 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg transition-all"
        title="Eliminar docente"
      >
        <Trash2 size={18} />
      </button>
    </div>
  )

  return (
    <div className="p-6 animate-fadeIn">
      {/* 🔹 Encabezado mejorado */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-600/10 rounded-xl">
            <Users size={32} className="text-blue-700" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-blue-900 flex items-center gap-2">
              Gestión de Docentes
            </h1>
            <p className="text-blue-700 text-sm mt-1">Administra los profesores de la institución</p>
          </div>
        </div>
        <Button
          onClick={() => {
            setShowModal(true)
            setEditing(null)
            setForm({ name: '', email: '', max_weekly_hours: '', notes: '' })
          }}
          className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2 shadow-lg"
        >
          <UserPlus size={18} />
          Nuevo Docente
        </Button>
      </div>

      {/* 🔹 Contenido principal */}
      {loading ? (
        <div className="text-center py-8 text-gray-500 animate-pulse">
          Cargando docentes...
        </div>
      ) : teachers.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-xl shadow-sm text-gray-500">
          No hay docentes registrados todavía.
        </div>
      ) : (
        <div className="bg-white shadow-md rounded-xl overflow-hidden">
          <Table
            headers={['#', 'Nombre', 'Email', 'Horas/Semana', 'Notas', 'Acciones']}
            data={teachers.map((t, i) => [
              i + 1,
              t.name,
              t.email || '—',
              t.max_weekly_hours || '—',
              t.notes || '—',
              renderActions(t),
            ])}
          />
        </div>
      )}

      {/* Modal Crear/Editar */}
      <Modal
        open={showModal}
        title={editing ? 'Editar Docente' : 'Nuevo Docente'}
        onClose={() => {
          setShowModal(false)
          setEditing(null)
        }}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Sección: Información Personal */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-blue-900">Información Personal</h3>
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                Nombre completo
                <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors hover:border-blue-400"
                placeholder="Ej: Juan Pérez"
              />
              <span className="text-xs text-gray-500 font-normal">Nombre completo del docente</span>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                Correo electrónico
                <span className="text-gray-400 text-xs">(opcional)</span>
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors hover:border-blue-400"
                placeholder="Ej: docente@instituto.edu"
              />
              <span className="text-xs text-gray-500 font-normal">Correo de contacto del docente</span>
            </div>
          </div>

          {/* Sección: Configuración de Disponibilidad */}
          <div className="space-y-4 border-t-2 border-gray-100 pt-4">
            <h3 className="text-sm font-bold text-blue-900">Configuración de Disponibilidad</h3>
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                Horas máximas por semana
                <span className="text-gray-400 text-xs">(opcional)</span>
              </label>
              <input
                type="number"
                name="max_weekly_hours"
                value={form.max_weekly_hours}
                onChange={handleChange}
                min="0"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors hover:border-blue-400"
                placeholder="Ej: 20"
              />
              <span className="text-xs text-gray-500 font-normal">Límite de horas de clase por semana</span>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                Notas
                <span className="text-gray-400 text-xs">(opcional)</span>
              </label>
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows="3"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors hover:border-blue-400 resize-none"
                placeholder="Comentarios adicionales..."
              />
              <span className="text-xs text-gray-500 font-normal">Información adicional sobre el docente</span>
            </div>
          </div>

          {/* Error display */}
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
              <p className="text-red-700 font-medium text-sm">{error}</p>
            </div>
          )}

          {/* Botones */}
          <div className="flex gap-4 pt-4 border-t-2 border-gray-100">
            <button
              type="button"
              onClick={() => {
                setShowModal(false)
                setEditing(null)
              }}
              className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 border-2 border-gray-200 rounded-lg font-semibold transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`flex-1 px-6 py-3 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl ${
                editing
                  ? 'bg-gradient-to-r from-amber-600 to-orange-700 hover:from-amber-700 hover:to-orange-800'
                  : 'bg-gradient-to-r from-slate-700 to-blue-800 hover:from-slate-800 hover:to-blue-900'
              }`}
            >
              {editing ? 'Actualizar Docente' : 'Crear Docente'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
