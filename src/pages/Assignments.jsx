import React, { useEffect, useState } from 'react'
import api from '../api/axios'
import Button from '../components/Button'
import Table from '../components/Table'
import Modal from '../components/Modal'

export default function Assignments() {
  const [sections, setSections] = useState([])
  const [teachers, setTeachers] = useState([])
  const [rooms, setRooms] = useState([])
  const [timeslots, setTimeslots] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedSection, setSelectedSection] = useState(null)
  const [form, setForm] = useState({ teacherId: '', roomId: '', timeslotId: '' })

  // Cargar datos
  const fetchData = async () => {
    setLoading(true)
    try {
      const [secRes, teachRes, roomRes, timeRes] = await Promise.all([
        api.get('/sections'),
        api.get('/teachers'),
        api.get('/rooms'),
        api.get('/timeslots'),
      ])
      setSections(secRes.data)
      setTeachers(teachRes.data)
      setRooms(roomRes.data)
      setTimeslots(timeRes.data)
    } catch (err) {
      console.error('Error al cargar datos:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Abrir modal para asignar
  const handleAssign = (section) => {
    setSelectedSection(section)
    setForm({
      teacherId: section.teacher?.id || '',
      roomId: section.assigned_room?.id || '',
      timeslotId: section.assigned_timeslot?.id || '',
    })
    setShowModal(true)
  }

  // Guardar asignación
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedSection) return

    try {
      const payload = {
        teacherId: form.teacherId ? String(form.teacherId) : undefined,
        assignedRoomId: form.roomId ? String(form.roomId) : undefined,
        assignedTimeslotId: form.timeslotId ? String(form.timeslotId) : undefined,
      }
      
      console.log('📤 Guardando asignación:', payload)
      
      await api.patch(`/sections/${selectedSection.id}`, payload)
      alert('✅ Asignación guardada correctamente')
      setShowModal(false)
      fetchData() // Recargar datos para ver los cambios
    } catch (err) {
      console.error('Error al guardar:', err)
      alert('❌ Error al guardar la asignación: ' + (err.response?.data?.message || err.message))
    }
  }

  // Estado de asignación
  const getAssignmentStatus = (section) => {
    const hasTeacher = section.teacher
    const hasRoom = section.assigned_room
    const hasTimeslot = section.assigned_timeslot

    if (hasTeacher && hasRoom && hasTimeslot) {
      return <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">✓ Completa</span>
    }
    if (hasTeacher || hasRoom || hasTimeslot) {
      return <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">⚠ Parcial</span>
    }
    return <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold">✗ Sin asignar</span>
  }

  if (loading) {
    return <div className="text-center py-8 animate-pulse">Cargando secciones...</div>
  }

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
        <p className="text-sm text-blue-800">
          <strong>💡 Asigna recursos a cada sección:</strong> Selecciona el profesor, aula y horario para cada sección creada.
        </p>
      </div>

      {sections.length === 0 ? (
        <div className="bg-white p-8 rounded-xl shadow-sm text-center">
          <p className="text-gray-500">No hay secciones creadas. Ve a Planificación → Secciones para crear.</p>
        </div>
      ) : (
        <div className="bg-white shadow-md rounded-xl overflow-hidden">
          <Table
            headers={['Sección', 'Curso', 'Profesor', 'Aula', 'Horario', 'Estado', 'Acciones']}
            data={sections.map((sec) => [
              sec.code || '—',
              sec.offering?.course?.name || '—',
              sec.teacher?.name || '—',
              sec.assigned_room?.name || '—',
              (sec.assigned_timeslot?.startTime || sec.assigned_timeslot?.start_time) 
                ? `${sec.assigned_timeslot.startTime || sec.assigned_timeslot.start_time} - ${sec.assigned_timeslot.endTime || sec.assigned_timeslot.end_time}` 
                : '—',
              getAssignmentStatus(sec),
              <button
                onClick={() => handleAssign(sec)}
                className="px-4 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm transition"
              >
                Asignar
              </button>
            ])}
          />
        </div>
      )}

      {/* Modal de Asignación */}
      <Modal
        open={showModal}
        title={`Asignar Recursos: ${selectedSection?.code}`}
        onClose={() => setShowModal(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
            <p className="text-sm text-blue-900"><span className="font-semibold">Sección:</span> {selectedSection?.code}</p>
            <p className="text-sm text-blue-700 mt-1">Asigna los recursos disponibles a esta sección</p>
          </div>

          {/* Profesor */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              Profesor <span className="text-xs text-gray-500 font-normal">(Opcional)</span>
            </label>
            <select
              value={form.teacherId}
              onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
            >
              <option value="">-- Sin asignar --</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} {t.specialty ? `(${t.specialty})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Aula */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              Aula <span className="text-xs text-gray-500 font-normal">(Opcional)</span>
            </label>
            <select
              value={form.roomId}
              onChange={(e) => setForm({ ...form, roomId: e.target.value })}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
            >
              <option value="">-- Sin asignar --</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} {r.capacity ? `(Capacidad: ${r.capacity})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Horario */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              Horario <span className="text-xs text-gray-500 font-normal">(Opcional)</span>
            </label>
            <select
              value={form.timeslotId}
              onChange={(e) => setForm({ ...form, timeslotId: e.target.value })}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
            >
              <option value="">-- Sin asignar --</option>
              {timeslots.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name || `${t.day_of_week} ${t.start_time}-${t.end_time}`}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-4 pt-4 border-t-2 border-gray-100">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold transition-all border-2 border-gray-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-gradient-to-r from-slate-700 to-blue-800 hover:from-slate-800 hover:to-blue-900 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl"
            >
              Guardar Asignación
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
