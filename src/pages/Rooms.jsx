// src/pages/Rooms.jsx
import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { DoorOpen, Plus, Edit2, Trash2, Map } from 'lucide-react'
import Card from '../components/Card'
import SectionTitle from '../components/SectionTitle'
import Button from '../components/Button'
import Table from '../components/Table'
import Modal from '../components/Modal'
import Input from '../components/Input'
import RoomMap from '../components/RoomMap'
import api from '../api/axios'

export default function Rooms() {
  const [rooms, setRooms] = useState([])
  const [sections, setSections] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [showMap, setShowMap] = useState(false)

  const [form, setForm] = useState({
    id: null,
    code: '',
    name: '',
    capacity: '',
    type: '',
    features: '',
  })

  // 🔄 Obtener salas y secciones
  const fetchRooms = async () => {
    setLoading(true)
    try {
      const [roomsRes, sectionsRes, enrollmentsRes] = await Promise.all([
        api.get('/rooms'),
        api.get('/sections'),
        api.get('/student-sections')
      ])
      
      console.log('📊 Datos cargados:')
      console.log('- Rooms:', roomsRes.data?.length || 0)
      console.log('- Sections:', sectionsRes.data?.length || 0)
      console.log('- Enrollments:', enrollmentsRes.data?.length || 0, enrollmentsRes.data)
      
      setRooms(roomsRes.data || [])
      setSections(sectionsRes.data || [])
      setEnrollments(enrollmentsRes.data || [])
    } catch (err) {
      console.error('❌ Error cargando datos:', err)
      alert('❌ No se pudieron cargar los datos.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRooms()
  }, [])

  // ✍️ Cambios del formulario
  const handleChange = e => {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
  }

  // 🔁 Reset formulario
  const resetForm = () => {
    setForm({ id: null, code: '', name: '', capacity: '', type: '', features: '' })
    setIsEditing(false)
  }

  // ✏️ Editar sala
  const handleEdit = room => {
    setForm({
      id: room.id,
      code: room.code || '',
      name: room.name || '',
      capacity: room.capacity?.toString() || '',
      type: room.type || '',
      features: room.features ? JSON.stringify(room.features, null, 2) : '',
    })
    setIsEditing(true)
    setModalOpen(true)
  }

  // 💾 Crear o actualizar sala
  const handleSubmit = async e => {
    e.preventDefault()

    if (!form.code.trim() || !form.name.trim() || !form.capacity) {
      return alert('⚠️ Debes llenar los campos obligatorios: código, nombre y capacidad.')
    }

    // Validar JSON en features
    let featuresParsed = undefined
    if (form.features && form.features.trim() !== '') {
      try {
        featuresParsed = JSON.parse(form.features)
      } catch {
        return alert('⚠️ El campo "Características" debe ser un JSON válido o estar vacío.')
      }
    }

    const payload = {
      code: form.code.trim(),
      name: form.name.trim(),
      capacity: parseInt(form.capacity, 10),
      type: form.type?.trim() || undefined,
      features: featuresParsed,
    }

    try {
      if (isEditing && form.id) {
        await api.patch(`/rooms/${form.id}`, payload)
        alert('✅ Sala actualizada correctamente.')
      } else {
        await api.post('/rooms', payload)
        alert('✅ Sala creada correctamente.')
      }
      resetForm()
      setModalOpen(false)
      fetchRooms()
    } catch (err) {
      console.error('❌ Error al guardar sala:', err)
      const msg = err.response?.data?.message || err.message || 'Error en la petición.'
      alert(`❌ No se pudo guardar la sala: ${msg}`)
    }
  }

  // 🗑️ Eliminar sala
  const handleDelete = async id => {
    if (!window.confirm('🗑️ ¿Deseas eliminar esta sala?')) return
    try {
      await api.delete(`/rooms/${id}`)
      alert('🗑️ Sala eliminada correctamente.')
      fetchRooms()
    } catch (err) {
      console.error('❌ Error al eliminar sala:', err)
      alert('❌ No se pudo eliminar la sala.')
    }
  }

  // 🔹 Renderizar acciones
  const renderActions = room => {
    // Obtener secciones asignadas a esta aula con su número real de estudiantes
    const sectionsInRoom = sections.filter(s => s.assigned_room?.id === room.id).map(section => {
      // Contar estudiantes REALMENTE matriculados en esta sección
      const enrolledCount = enrollments.filter(e => {
        const sectionId = e.section?.id || e.sectionId
        return sectionId === section.id || String(sectionId) === String(section.id)
      }).length
      
      console.log(`Sección ${section.code}: ${enrolledCount} estudiantes matriculados de ${enrollments.length} totales`)
      
      return {
        ...section,
        enrolledStudents: enrolledCount
      }
    })
    
    return (
    <div className="flex gap-2">
      <button
        onClick={() => {
          console.log('Abriendo mapa para aula:', room.name, 'con secciones:', sectionsInRoom)
          setSelectedRoom({ ...room, sections: sectionsInRoom })
          setShowMap(true)
        }}
        className="group relative p-2 bg-green-50 text-green-600 hover:bg-green-600 hover:text-white rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
        title="Ver mapa del aula"
      >
        <Map size={16} />
        <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          Ver Mapa
        </span>
      </button>
      <button
        onClick={() => handleEdit(room)}
        className="group relative p-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
        title="Editar sala"
      >
        <Edit2 size={16} />
        <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          Editar
        </span>
      </button>
      <button
        onClick={() => handleDelete(room.id)}
        className="group relative p-2 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
        title="Eliminar sala"
      >
        <Trash2 size={16} />
        <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          Eliminar
        </span>
      </button>
    </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 🔹 Header con estadísticas */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-xl p-6 border border-slate-200"
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-slate-600 to-slate-700 rounded-lg shadow-md">
              <DoorOpen size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Gestión de Aulas</h2>
              <p className="text-sm text-gray-600 mt-1">
                Administra aulas, laboratorios y espacios | Total: <span className="font-semibold text-slate-700">{rooms.length}</span> espacios
              </p>
            </div>
          </div>
          <Button
            onClick={() => {
              setModalOpen(true)
              setIsEditing(false)
              resetForm()
            }}
            variant="primary"
            icon={Plus}
          >
            Nueva Aula
          </Button>
        </div>
      </motion.div>

      {/* 🔹 Tabla */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-slate-600 border-t-transparent"></div>
          <p className="text-gray-500 mt-4">Cargando aulas...</p>
        </div>
      ) : rooms.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16 bg-gradient-to-br from-slate-50 to-blue-50 rounded-xl border-2 border-dashed border-slate-200"
        >
          <DoorOpen size={64} className="mx-auto text-slate-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No hay aulas registradas</h3>
          <p className="text-gray-500 text-sm">Comience registrando su primera aula o espacio</p>
        </motion.div>
      ) : (
        <Table
          title="Aulas"
          headers={[
            'Código',
            'Nombre',
            'Capacidad',
            'Tipo',
            'Características',
            'Acciones',
          ]}
          data={rooms.map(r => [
            r.code,
            r.name,
            r.capacity,
            r.type || '—',
            <pre key={r.id} className="text-xs bg-gray-50 p-1 rounded max-w-[200px] overflow-auto">
              {JSON.stringify(r.features || {}, null, 2)}
            </pre>,
            renderActions(r),
          ])}
        />
      )}

      {/* 🔹 Modal crear/editar */}
      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false)
          setIsEditing(false)
        }}
        title={isEditing ? 'Editar Sala' : 'Nueva Sala'}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Información básica */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              Nombre <span className="text-red-500">*</span>
              <span className="text-xs text-gray-500 font-normal">(Ej: Laboratorio de Informática)</span>
            </label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Ej: Laboratorio de Informática"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                Código <span className="text-red-500">*</span>
                <span className="text-xs text-gray-500 font-normal">(Ej: A101)</span>
              </label>
              <input
                name="code"
                value={form.code}
                onChange={handleChange}
                placeholder="Ej: A101"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                Capacidad <span className="text-red-500">*</span>
                <span className="text-xs text-gray-500 font-normal">(Personas)</span>
              </label>
              <input
                type="number"
                name="capacity"
                min="1"
                value={form.capacity}
                onChange={handleChange}
                placeholder="Ej: 30"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
                required
              />
            </div>
          </div>

          {/* Configuración adicional */}
          <div className="space-y-4 pt-4 border-t-2 border-gray-100">
            <h3 className="text-sm font-bold text-blue-900">Configuración Adicional</h3>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                Tipo de Sala <span className="text-xs text-gray-500 font-normal">(Opcional)</span>
              </label>
              <input
                name="type"
                value={form.type}
                onChange={handleChange}
                placeholder="Ej: Laboratorio, Aula, Auditorio"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                Características <span className="text-xs text-gray-500 font-normal">(JSON opcional)</span>
              </label>
              <textarea
                name="features"
                value={form.features}
                onChange={handleChange}
                placeholder='Ej: {"computers":20,"projector":true}'
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors h-24 font-mono text-sm"
              />
            </div>
          </div>

          <div className="flex gap-4 pt-4 border-t-2 border-gray-100">
            <button
              type="button"
              onClick={() => {
                setModalOpen(false)
                resetForm()
              }}
              className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold transition-all border-2 border-gray-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-gradient-to-r from-slate-700 to-blue-800 hover:from-slate-800 hover:to-blue-900 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl"
            >
              {isEditing ? 'Actualizar Sala' : 'Crear Sala'}
            </button>
          </div>
        </form>
      </Modal>

      {/* 🔹 Modal de mapa del aula */}
      {showMap && selectedRoom && (
        <RoomMap
          room={selectedRoom}
          sections={selectedRoom.sections || []}
          isOpen={showMap}
          onClose={() => {
            setShowMap(false)
            setSelectedRoom(null)
            // Recargar datos para reflejar nuevas asignaciones
            fetchRooms()
          }}
        />
      )}
    </div>
  )
}
