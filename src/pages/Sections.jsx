import React, { useEffect, useState } from 'react'
import {
  getSections,
  createSection,
  updateSection,
  deleteSection,
} from '../api/sections'
import { getOfferings } from '../api/offerings'
import { getRooms } from '../api/rooms'
import { getTimeslots } from '../api/timeslots'

import Button from '../components/Button'
import Table from '../components/Table'
import Modal from '../components/Modal'
import SectionTitle from '../components/SectionTitle'
import { FaEdit, FaTrash, FaDoorOpen, FaClock } from 'react-icons/fa'

export default function Sections() {
  const [sections, setSections] = useState([])
  const [offerings, setOfferings] = useState([])
  const [rooms, setRooms] = useState([])
  const [timeslots, setTimeslots] = useState([])

  const [form, setForm] = useState({
    offeringId: '',
    code: '',
    capacity: 0,
    assignedRoomId: '',
    assignedTimeslotId: '',
  })

  const [editing, setEditing] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)

  // 🔹 Cargar datos iniciales
  const loadData = async () => {
    try {
      setLoading(true)
      const [secRes, offRes, roomRes, tsRes] = await Promise.all([
        getSections(),
        getOfferings(),
        getRooms(),
        getTimeslots(),
      ])

      const secData = Array.isArray(secRes.data) ? secRes.data : secRes.data.data
      const offData = Array.isArray(offRes.data) ? offRes.data : offRes.data.data
      const roomData = Array.isArray(roomRes.data) ? roomRes.data : roomRes.data.data
      const tsData = Array.isArray(tsRes.data) ? tsRes.data : tsRes.data.data

      setSections(secData || [])
      setOfferings(offData || [])
      setRooms(roomData || [])
      setTimeslots(tsData || [])
    } catch (err) {
      console.error('Error al cargar datos:', err)
      alert('❌ Error al cargar los datos de secciones.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // 🔹 Guardar o actualizar sección
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.offeringId) return alert('⚠️ Seleccione un curso antes de continuar.')

    try {
      setLoading(true)
      
      // Preparar datos - convertir a string los IDs
      const payload = {
        offeringId: String(form.offeringId),
        code: form.code,
        capacity: Number(form.capacity),
        assignedRoomId: form.assignedRoomId ? String(form.assignedRoomId) : undefined,
        assignedTimeslotId: form.assignedTimeslotId ? String(form.assignedTimeslotId) : undefined,
      }
      
      console.log('📤 Enviando sección:', payload)
      
      if (editing) {
        await updateSection(editing.id, payload)
        alert('✏️ Sección actualizada correctamente.')
      } else {
        await createSection(payload)
        alert('✅ Sección creada exitosamente.')
      }

      setForm({
        offeringId: '',
        code: '',
        capacity: 0,
        assignedRoomId: '',
        assignedTimeslotId: '',
      })
      setEditing(null)
      setShowModal(false)
      loadData()
    } catch (err) {
      console.error('Error al guardar sección:', err)
      const errorMsg = err.response?.data?.message || err.message || 'Error desconocido'
      alert('❌ No se pudo guardar la sección: ' + errorMsg)
    } finally {
      setLoading(false)
    }
  }

  // 🔹 Eliminar sección
  const handleDelete = async (id) => {
    if (!window.confirm('🗑️ ¿Eliminar esta sección?')) return
    try {
      await deleteSection(id)
      alert('🗑️ Sección eliminada correctamente.')
      loadData()
    } catch (err) {
      console.error('Error al eliminar sección:', err)
      alert('❌ No se pudo eliminar la sección.')
    }
  }

  // 🔹 Editar sección
  const handleEdit = (section) => {
    setForm({
      offeringId: section.offering?.id || '',
      code: section.code,
      capacity: section.capacity,
      assignedRoomId: section.assigned_room?.id || '',
      assignedTimeslotId: section.assigned_timeslot?.id || '',
    })
    setEditing(section)
    setShowModal(true)
  }

  // 🔹 Acciones de tabla
  const renderActions = (s) => (
    <div className="flex justify-center gap-3">
      <button
        onClick={() => handleEdit(s)}
        className="text-blue-600 hover:text-blue-800 transition"
        title="Editar sección"
      >
        <FaEdit size={16} />
      </button>
      <button
        onClick={() => handleDelete(s.id)}
        className="text-red-600 hover:text-red-800 transition"
        title="Eliminar sección"
      >
        <FaTrash size={16} />
      </button>
    </div>
  )

  return (
    <div className="p-6 animate-fadeIn">
      {/* Título */}
      <div className="flex justify-between items-center mb-6">
        <SectionTitle title="📚 Gestión de Secciones" />
        <Button
          onClick={() => {
            setShowModal(true)
            setEditing(null)
            setForm({
              offeringId: '',
              code: '',
              capacity: 0,
              assignedRoomId: '',
              assignedTimeslotId: '',
            })
          }}
          className="bg-blue-600 hover:bg-blue-700"
        >
          + Nueva Sección
        </Button>
      </div>

      {/* Contenido */}
      {loading ? (
        <div className="text-center py-8 text-gray-500 animate-pulse">
          Cargando secciones...
        </div>
      ) : sections.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-xl shadow-sm text-gray-500">
          No hay secciones registradas todavía.
        </div>
      ) : (
        <div className="bg-white shadow-md rounded-xl overflow-hidden">
          <Table
            headers={[
              'Curso',
              'Código',
              'Capacidad',
              'Aula',
              'Horario',
              'Acciones',
            ]}
            data={sections.map((s) => [
              s.offering?.course?.name || '—',
              s.code,
              s.capacity,
              s.assigned_room ? (
                <div className="flex items-center gap-1 justify-center">
                  <FaDoorOpen className="text-blue-600" />
                  {s.assigned_room.name}
                </div>
              ) : (
                '—'
              ),
              s.assigned_timeslot ? (
                <div className="flex items-center gap-1 justify-center">
                  <FaClock className="text-gray-700" />
                  {`${s.assigned_timeslot.startTime || s.assigned_timeslot.start_time} - ${
                    s.assigned_timeslot.endTime || s.assigned_timeslot.end_time
                  }`}
                </div>
              ) : (
                '—'
              ),
              renderActions(s),
            ])}
          />
        </div>
      )}

      {/* Modal Crear / Editar */}
      <Modal
        open={showModal}
        title={editing ? 'Editar Sección' : 'Nueva Sección'}
        onClose={() => {
          setShowModal(false)
          setEditing(null)
        }}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Información Básica */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-blue-900">Información Básica</h3>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                Curso / Oferta <span className="text-red-500">*</span>
              </label>
              <select
                value={form.offeringId}
                onChange={(e) => setForm({ ...form, offeringId: e.target.value })}
                required
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              >
                <option value="">-- Selecciona un curso --</option>
                {offerings.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.course?.name} ({o.semester?.name || 'Sin semestre'})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  Código <span className="text-red-500">*</span>
                  <span className="text-xs text-gray-500 font-normal">(A1, B2, etc.)</span>
                </label>
                <input
                  type="text"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  required
                  placeholder="Ej: A1"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  Capacidad <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={form.capacity}
                  onChange={(e) =>
                    setForm({ ...form, capacity: parseInt(e.target.value) })
                  }
                  min={1}
                  required
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Asignación de Recursos */}
          <div className="space-y-4 pt-4 border-t-2 border-gray-100">
            <h3 className="text-sm font-bold text-blue-900">Asignación de Recursos</h3>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                Aula <span className="text-xs text-gray-500 font-normal">(Opcional)</span>
              </label>
              <select
                value={form.assignedRoomId}
                onChange={(e) =>
                  setForm({ ...form, assignedRoomId: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              >
                <option value="">
                  {rooms.length ? '-- Sin asignar --' : 'No hay aulas registradas'}
                </option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} (Capacidad: {r.capacity})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                Horario <span className="text-xs text-gray-500 font-normal">(Opcional)</span>
              </label>
              <select
                value={form.assignedTimeslotId}
                onChange={(e) =>
                  setForm({ ...form, assignedTimeslotId: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              >
                <option value="">
                  {timeslots.length
                    ? '-- Sin asignar --'
                    : 'No hay horarios disponibles'}
                </option>
                {timeslots.map((ts) => (
                  <option key={ts.id} value={ts.id}>
                    {(ts.startTime || ts.start_time) +
                      ' - ' +
                      (ts.endTime || ts.end_time)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-4 pt-4 border-t-2 border-gray-100">
            <button
              type="button"
              onClick={() => {
                setShowModal(false)
                setEditing(null)
              }}
              className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold transition-all border-2 border-gray-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl ${
                editing 
                  ? 'bg-gradient-to-r from-amber-600 to-orange-700 hover:from-amber-700 hover:to-orange-800 text-white' 
                  : 'bg-gradient-to-r from-slate-700 to-blue-800 hover:from-slate-800 hover:to-blue-900 text-white'
              }`}
            >
              {editing ? 'Actualizar Sección' : 'Crear Sección'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
