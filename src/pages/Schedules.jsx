import React, { useState, useEffect } from 'react'
import api from '../api/axios'
import Button from '../components/Button'
import Table from '../components/Table'
import Modal from '../components/Modal'
import { Calendar, Edit2, Trash2 } from 'lucide-react'

export default function Schedules() {
  const [roomSchedules, setRoomSchedules] = useState([])
  const [teacherSchedules, setTeacherSchedules] = useState([])
  const [form, setForm] = useState({
    roomId: '',
    teacherId: '',
    timeslotId: '',
    sectionId: '',
    semesterId: '',
  })

  const [rooms, setRooms] = useState([])
  const [teachers, setTeachers] = useState([])
  const [timeslots, setTimeslots] = useState([])
  const [sections, setSections] = useState([])
  const [semesters, setSemesters] = useState([])

  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editingType, setEditingType] = useState(null) // 'rooms' o 'teachers'

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [
        roomSchedRes,
        teacherSchedRes,
        roomsRes,
        teachersRes,
        timesRes,
        sectRes,
        semRes,
      ] = await Promise.all([
        api.get('/schedules/rooms'),
        api.get('/schedules/teachers'),
        api.get('/rooms'),
        api.get('/teachers'),
        api.get('/timeslots'),
        api.get('/sections'),
        api.get('/semesters'),
      ])

      setRoomSchedules(roomSchedRes.data)
      setTeacherSchedules(teacherSchedRes.data)
      setRooms(roomsRes.data)
      setTeachers(teachersRes.data)
      setTimeslots(timesRes.data)
      setSections(sectRes.data)
      setSemesters(semRes.data)
    } catch (err) {
      console.error('❌ Error cargando datos:', err)
      alert('No se pudieron cargar los horarios.')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  // 🔹 Crear o actualizar horario
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (
      !form.roomId ||
      !form.teacherId ||
      !form.timeslotId ||
      !form.sectionId ||
      !form.semesterId
    ) {
      alert('⚠️ Completa todos los campos antes de guardar.')
      return
    }

    try {
      if (editingId) {
        // 🔄 Actualizar horario
        await Promise.all([
          api.patch(`/schedules/rooms/${editingId}`, {
            roomId: form.roomId,
            timeslotId: form.timeslotId,
            sectionId: form.sectionId,
            semesterId: form.semesterId,
          }),
          api.patch(`/schedules/teachers/${editingId}`, {
            teacherId: form.teacherId,
            timeslotId: form.timeslotId,
            sectionId: form.sectionId,
            semesterId: form.semesterId,
          }),
        ])
        alert('✅ Horario actualizado correctamente.')
      } else {
        // ➕ Crear nuevo horario
        await Promise.all([
          api.post('/schedules/rooms', {
            roomId: form.roomId,
            timeslotId: form.timeslotId,
            sectionId: form.sectionId,
            semesterId: form.semesterId,
          }),
          api.post('/schedules/teachers', {
            teacherId: form.teacherId,
            timeslotId: form.timeslotId,
            sectionId: form.sectionId,
            semesterId: form.semesterId,
          }),
        ])
        alert('✅ Horario agregado correctamente.')
      }

      setForm({
        roomId: '',
        teacherId: '',
        timeslotId: '',
        sectionId: '',
        semesterId: '',
      })
      setEditingId(null)
      setShowModal(false)
      fetchData()
    } catch (err) {
      console.error('❌ Error al guardar horario:', err)
      alert(err.response?.data?.message || 'Error al guardar horario')
    }
  }

  const handleDelete = async (id, type) => {
    if (!window.confirm('¿Eliminar este horario?')) return
    try {
      await api.delete(`/schedules/${type}/${id}`)
      fetchData()
    } catch (err) {
      console.error('❌ Error al eliminar horario:', err)
      alert('No se pudo eliminar el horario.')
    }
  }

  // ✏️ Editar horario
  const handleEdit = (schedule, type) => {
    setEditingId(schedule.id)
    setEditingType(type)
    setForm({
      roomId: schedule.room?.id || '',
      teacherId: schedule.teacher?.id || '',
      timeslotId: schedule.timeslot?.id || '',
      sectionId: schedule.section?.id || '',
      semesterId: schedule.semester?.id || '',
    })
    setShowModal(true)
  }

  return (
    <div>
      {/* Encabezado mejorado */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-blue-600/10 rounded-xl">
          <Calendar size={32} className="text-blue-700" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-blue-900">Horarios Asignados</h2>
          <p className="text-blue-700 text-sm mt-1">Gestiona los horarios de aulas y docentes</p>
        </div>
      </div>

      {/* Contenido */}
      <div className="space-y-6 animate-fadeIn">
        {/* Botón para crear nuevo */}
        <div className="flex justify-end">
          <Button
            onClick={() => {
              setEditingId(null)
              setShowModal(true)
            }}
            className="bg-blue-600 hover:bg-blue-700"
          >
            + Nuevo Horario
          </Button>
        </div>

        {/* Tabla de Aulas */}
        <div className="bg-white shadow rounded-xl p-5 mb-8">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">
          Horarios por Aula
        </h2>
        {loading ? (
          <div className="text-center py-6 text-gray-500">Cargando...</div>
        ) : roomSchedules.length === 0 ? (
          <div className="text-center py-6 text-gray-500 italic">
            No hay horarios por aula registrados.
          </div>
        ) : (
          <Table
            headers={['Aula', 'Sección', 'Horario', 'Semestre', 'Acciones']}
            data={roomSchedules.map((r) => [
              r.room?.name || '—',
              r.section?.code || '—',
              r.timeslot
                ? `Día ${r.timeslot.day_of_week} | ${r.timeslot.start_time} - ${r.timeslot.end_time}`
                : '—',
              r.semester?.name || '—',
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => handleEdit(r, 'rooms')}
                  className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg transition-all"
                  title="Editar horario"
                >
                  <Edit2 size={18} />
                </button>
                <button
                  onClick={() => handleDelete(r.id, 'rooms')}
                  className="p-2 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg transition-all"
                  title="Eliminar horario"
                >
                  <Trash2 size={18} />
                </button>
              </div>,
            ])}
          />
        )}
      </div>

      {/* Tabla de Docentes */}
      <div className="bg-white shadow rounded-xl p-5">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">
          Horarios por Docente
        </h2>
        {loading ? (
          <div className="text-center py-6 text-gray-500">Cargando...</div>
        ) : teacherSchedules.length === 0 ? (
          <div className="text-center py-6 text-gray-500 italic">
            No hay horarios por docente registrados.
          </div>
        ) : (
          <Table
            headers={['Docente', 'Sección', 'Horario', 'Semestre', 'Acciones']}
            data={teacherSchedules.map((t) => [
              t.teacher?.name || '—',
              t.section?.code || '—',
              t.timeslot
                ? `Día ${t.timeslot.day_of_week} | ${t.timeslot.start_time} - ${t.timeslot.end_time}`
                : '—',
              t.semester?.name || '—',
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => handleEdit(t, 'teachers')}
                  className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg transition-all"
                  title="Editar horario"
                >
                  <Edit2 size={18} />
                </button>
                <button
                  onClick={() => handleDelete(t.id, 'teachers')}
                  className="p-2 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg transition-all"
                  title="Eliminar horario"
                >
                  <Trash2 size={18} />
                </button>
              </div>,
            ])}
          />
        )}
      </div>
      </div>

      {/* Modal de creación / edición */}
      <Modal
        open={showModal}
        title={editingId ? 'Editar Asignación de Horario' : 'Nueva Asignación de Horario'}
        onClose={() => setShowModal(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Información básica */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-blue-900">Asignación Principal</h3>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                Semestre <span className="text-red-500">*</span>
              </label>
              <select
                name="semesterId"
                value={form.semesterId}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              >
                <option value="">-- Selecciona un semestre --</option>
                {semesters.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                Sección <span className="text-red-500">*</span>
              </label>
              <select
                name="sectionId"
                value={form.sectionId}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              >
                <option value="">-- Selecciona una sección --</option>
                {sections.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.code}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Recursos */}
          <div className="space-y-4 pt-4 border-t-2 border-gray-100">
            <h3 className="text-sm font-bold text-blue-900">Recursos</h3>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                Aula <span className="text-xs text-gray-500 font-normal">(Opcional)</span>
              </label>
              <select
                name="roomId"
                value={form.roomId}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              >
                <option value="">-- Sin asignar --</option>
                {rooms.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                Docente <span className="text-xs text-gray-500 font-normal">(Opcional)</span>
              </label>
              <select
                name="teacherId"
                value={form.teacherId}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              >
                <option value="">-- Sin asignar --</option>
                {teachers.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                Horario <span className="text-xs text-gray-500 font-normal">(Opcional)</span>
              </label>
              <select
                name="timeslotId"
                value={form.timeslotId}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              >
                <option value="">-- Sin asignar --</option>
                {timeslots.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    Día {opt.day_of_week} | {opt.start_time} - {opt.end_time}
                  </option>
                ))}
              </select>
            </div>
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
              {editingId ? 'Actualizar Horario' : 'Crear Horario'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
