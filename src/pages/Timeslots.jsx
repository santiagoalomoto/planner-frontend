// src/pages/Timeslots.jsx
import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Clock, Plus, Edit2, Trash2, Calendar, Grid3x3 } from 'lucide-react'
import api from '../api/axios'
import Button from '../components/Button'
import Table from '../components/Table'
import Modal from '../components/Modal'
import SectionTitle from '../components/SectionTitle'

export default function Timeslots() {
  const [timeslots, setTimeslots] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)

  const [form, setForm] = useState({
    day_of_week: '',
    start_time: '',
    end_time: '',
    duration_minutes: '',
  })

  const dayNames = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

  // 🔹 Cargar horarios
  const fetchTimeslots = async () => {
    setLoading(true)
    try {
      const res = await api.get('/timeslots')
      setTimeslots(res.data || [])
    } catch (err) {
      console.error('Error al obtener horarios:', err)
      alert('❌ No se pudieron cargar los horarios.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTimeslots()
  }, [])

  // 🔹 Validación
  const validateTimeslot = ({ start_time, end_time, duration_minutes }) => {
    if (!start_time || !end_time) return 'Debe seleccionar una hora de inicio y fin.'
    const start = new Date(`1970-01-01T${start_time}:00`)
    const end = new Date(`1970-01-01T${end_time}:00`)
    if (end <= start) return 'La hora de fin debe ser mayor que la de inicio.'
    if (!duration_minutes || duration_minutes <= 0)
      return 'La duración debe ser mayor a 0 minutos.'
    const diffMinutes = (end - start) / 60000
    if (diffMinutes < duration_minutes)
      return 'La duración no puede ser mayor que el intervalo total.'
    return null
  }

  const checkOverlap = (payload) => {
    return timeslots.some((t) => {
      if (editing && (t.id === editing.id || t._id === editing._id)) return false
      if (t.day_of_week !== payload.day_of_week) return false
      const startNew = new Date(`1970-01-01T${payload.start_time}:00`)
      const endNew = new Date(`1970-01-01T${payload.end_time}:00`)
      const startExist = new Date(`1970-01-01T${t.start_time}:00`)
      const endExist = new Date(`1970-01-01T${t.end_time}:00`)
      return startNew < endExist && endNew > startExist
    })
  }

  // 🔹 Guardar o actualizar horario
  const handleSubmit = async (e) => {
    e.preventDefault()

    const error = validateTimeslot(form)
    if (error) return alert(error)

    const payload = {
      day_of_week: parseInt(form.day_of_week, 10),
      start_time: form.start_time,
      end_time: form.end_time,
      duration_minutes: parseInt(form.duration_minutes, 10),
    }

    if (checkOverlap(payload)) return alert('⚠️ Este horario se solapa con otro existente.')

    try {
      if (editing) {
        const id = editing.id ?? editing._id
        await api.patch(`/timeslots/${id}`, payload)
        alert('✏️ Horario actualizado correctamente.')
      } else {
        await api.post('/timeslots', payload)
        alert('✅ Horario creado correctamente.')
      }

      setShowModal(false)
      setEditing(null)
      setForm({ day_of_week: '', start_time: '', end_time: '', duration_minutes: '' })
      fetchTimeslots()
    } catch (err) {
      console.error('Error al guardar horario:', err)
      alert('❌ No se pudo guardar el horario.')
    }
  }

  // 🔹 Editar horario
  const handleEdit = (t) => {
    setEditing(t)
    setForm({
      day_of_week: t.day_of_week,
      start_time: t.start_time,
      end_time: t.end_time,
      duration_minutes: t.duration_minutes,
    })
    setShowModal(true)
  }

  // 🔹 Eliminar horario
  const handleDelete = async (t) => {
    const id = t.id ?? t._id
    if (!window.confirm('🗑️ ¿Seguro que deseas eliminar este horario?')) return
    try {
      await api.delete(`/timeslots/${id}`)
      alert('🗑️ Horario eliminado correctamente.')
      fetchTimeslots()
    } catch (err) {
      console.error('Error al eliminar horario:', err)
      alert('❌ No se pudo eliminar el horario.')
    }
  }

  const [viewMode, setViewMode] = useState('calendar') // 'calendar' o 'table'

  // 🔹 Manejar cambios del formulario
  const handleChange = (e) => {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
  }

  // Agrupar horarios por día
  const groupedByDay = dayNames.map((day, index) => ({
    day,
    dayIndex: index + 1,
    slots: timeslots.filter(t => t.day_of_week === index + 1).sort((a, b) => a.start_time.localeCompare(b.start_time))
  }))

  // 🔹 Renderizar acciones
  const renderActions = (t) => (
    <div className="flex gap-2 justify-center">
      <button
        onClick={() => handleEdit(t)}
        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
        title="Editar horario"
      >
        <Edit2 size={16} />
      </button>
      <button
        onClick={() => handleDelete(t)}
        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
        title="Eliminar horario"
      >
        <Trash2 size={16} />
      </button>
    </div>
  )

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 🔹 Header con controles */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Clock className="text-blue-700" size={28} />
            Gestión de Horarios
          </h2>
          <p className="text-sm text-gray-600 mt-1">Configure las franjas horarias semanales</p>
        </div>
        <div className="flex gap-3">
          {/* Toggle vista */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                viewMode === 'calendar' 
                  ? 'bg-white text-blue-700 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Calendar size={16} className="inline mr-1" />
              Calendario
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                viewMode === 'table' 
                  ? 'bg-white text-blue-700 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Grid3x3 size={16} className="inline mr-1" />
              Tabla
            </button>
          </div>
          
          <Button
            onClick={() => {
              setShowModal(true)
              setEditing(null)
              setForm({ day_of_week: '', start_time: '', end_time: '', duration_minutes: '' })
            }}
            variant="primary"
            icon={Plus}
          >
            Nuevo Horario
          </Button>
        </div>
      </div>

      {/* 🔹 Vista de Calendario */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
          <p className="text-gray-500 mt-4">Cargando horarios...</p>
        </div>
      ) : timeslots.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border-2 border-dashed border-blue-200"
        >
          <Clock size={64} className="mx-auto text-blue-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No hay horarios configurados</h3>
          <p className="text-gray-500 text-sm">Comience creando su primera franja horaria</p>
        </motion.div>
      ) : viewMode === 'calendar' ? (
        <div className="grid grid-cols-1 lg:grid-cols-7 gap-4">
          {groupedByDay.map((dayData, idx) => (
            <motion.div
              key={dayData.day}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
            >
              {/* Header del día */}
              <div className="bg-gradient-to-br from-slate-700 to-blue-800 px-4 py-3 text-white">
                <h3 className="font-bold text-sm text-center">{dayData.day}</h3>
                <p className="text-xs text-center text-slate-200 mt-0.5">
                  {dayData.slots.length} {dayData.slots.length === 1 ? 'bloque' : 'bloques'}
                </p>
              </div>
              
              {/* Bloques de horario */}
              <div className="p-3 space-y-2 min-h-[200px]">
                <AnimatePresence>
                  {dayData.slots.map((slot, i) => (
                    <motion.div
                      key={slot.id || slot._id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ delay: i * 0.03 }}
                      className="group relative bg-gradient-to-br from-blue-50 to-cyan-50 hover:from-blue-100 hover:to-cyan-100 rounded-lg p-3 border border-blue-200 hover:border-blue-400 transition-all cursor-pointer hover:shadow-md"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-gradient-to-br from-blue-600 to-cyan-600"></div>
                          <span className="text-xs font-semibold text-gray-700">
                            {slot.start_time}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {slot.end_time}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-1 text-xs text-gray-600 mb-2">
                        <Clock size={12} />
                        <span>{slot.duration_minutes} min</span>
                      </div>
                      
                      {/* Acciones al hover */}
                      <div className="absolute inset-0 bg-gradient-to-br from-slate-800/0 to-blue-900/0 group-hover:from-slate-800/90 group-hover:to-blue-900/90 rounded-lg flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <button
                          onClick={() => handleEdit(slot)}
                          className="p-2 bg-white/10 backdrop-blur-sm rounded-lg hover:bg-white/20 transition-all"
                          title="Editar"
                        >
                          <Edit2 size={14} className="text-white" />
                        </button>
                        <button
                          onClick={() => handleDelete(slot)}
                          className="p-2 bg-white/10 backdrop-blur-sm rounded-lg hover:bg-red-500 transition-all"
                          title="Eliminar"
                        >
                          <Trash2 size={14} className="text-white" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                
                {dayData.slots.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-8 text-gray-400">
                    <Clock size={24} className="mb-2 opacity-50" />
                    <p className="text-xs">Sin bloques</p>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white shadow-md rounded-xl overflow-hidden">
          <Table
            headers={['Día', 'Inicio', 'Fin', 'Duración (min)', 'Acciones']}
            data={timeslots.map((t) => [
              dayNames[t.day_of_week - 1],
              t.start_time,
              t.end_time,
              `${t.duration_minutes} min`,
              renderActions(t),
            ])}
          />
        </div>
      )}

      {/* 🔹 Modal Crear/Editar */}
      <Modal
        open={showModal}
        title={editing ? 'Editar Horario' : 'Nuevo Horario'}
        onClose={() => {
          setShowModal(false)
          setEditing(null)
        }}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Día de la semana */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              Día de la Semana <span className="text-red-500">*</span>
            </label>
            <select
              name="day_of_week"
              value={form.day_of_week}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
            >
              <option value="">-- Selecciona un día --</option>
              {dayNames.map((d, i) => (
                <option key={i} value={i + 1}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Horario */}
          <div className="space-y-4 pt-4 border-t-2 border-gray-100">
            <h3 className="text-sm font-bold text-blue-900">Configuración Horaria</h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  Hora de Inicio <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  name="start_time"
                  value={form.start_time}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  Hora de Fin <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  name="end_time"
                  value={form.end_time}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Duración */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              Duración <span className="text-xs text-gray-500 font-normal">(Minutos)</span>
            </label>
            <input
              type="number"
              name="duration_minutes"
              value={form.duration_minutes}
              onChange={handleChange}
              min="1"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              placeholder="Ej: 90"
              required
            />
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
              className="flex-1 px-6 py-3 bg-gradient-to-r from-slate-700 to-blue-800 hover:from-slate-800 hover:to-blue-900 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl"
            >
              {editing ? 'Actualizar Horario' : 'Crear Horario'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
