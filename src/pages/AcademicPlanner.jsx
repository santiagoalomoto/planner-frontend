import React, { useEffect, useState } from 'react'
import { Calendar, Plus, Edit2, Trash2, AlertTriangle, CheckCircle, Clock, User, DoorOpen, Info, HelpCircle } from 'lucide-react'
import api from '../api/axios'

export default function AcademicPlanner() {
  const [semesters, setSemesters] = useState([])
  const [selectedSemester, setSelectedSemester] = useState('')
  const [offerings, setOfferings] = useState([])
  const [sections, setSections] = useState([])
  const [teachers, setTeachers] = useState([])
  const [rooms, setRooms] = useState([])
  const [timeslots, setTimeslots] = useState([])
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editingSection, setEditingSection] = useState(null)
  const [conflicts, setConflicts] = useState([])
  const [showHelp, setShowHelp] = useState(false)
  const [notification, setNotification] = useState({ type: '', message: '', visible: false })
  const [showConflictsModal, setShowConflictsModal] = useState(false)

  const [form, setForm] = useState({
    offeringId: '',
    code: '',
    capacity: '',
    teacherId: '',
    roomId: '',
    timeslotId: ''
  })

  useEffect(() => {
    loadInitialData()
  }, [])

  useEffect(() => {
    if (selectedSemester) {
      loadSections()
    }
  }, [selectedSemester])

  useEffect(() => {
    if (showModal) {
      checkConflicts()
    }
  }, [form.teacherId, form.roomId, form.timeslotId, form.capacity])

  const loadInitialData = async () => {
    setLoading(true)
    try {
      const [semRes, teachRes, roomRes, timeRes] = await Promise.all([
        api.get('/semesters'),
        api.get('/teachers'),
        api.get('/rooms'),
        api.get('/timeslots')
      ])
      
      setSemesters(semRes.data || [])
      setTeachers(teachRes.data || [])
      setRooms(roomRes.data || [])
      setTimeslots(timeRes.data || [])
      
      if (semRes.data?.length > 0) {
        setSelectedSemester(semRes.data[0].id)
      }
    } catch (err) {
      console.error('Error cargando datos:', err)
    } finally {
      setLoading(false)
    }
  }

  const loadSections = async () => {
    setLoading(true)
    try {
      const [offRes, secRes] = await Promise.all([
        api.get(`/offerings?semesterId=${selectedSemester}`),
        api.get('/sections')
      ])
      
      console.log('📊 Datos cargados:')
      console.log('- Semestre seleccionado:', selectedSemester)
      console.log('- Offerings:', offRes.data)
      console.log('- Sections:', secRes.data)
      
      // Verificar estructura de offerings
      console.log('🔍 Detalle de offerings:')
      offRes.data?.forEach(off => {
        console.log(`  Offering ${off.course?.name}: semesterId=${off.semesterId}, semester.id=${off.semester?.id}`)
      })
      
      // Verificar estructura de sections
      console.log('🔍 Detalle de sections:')
      secRes.data?.forEach(sec => {
        console.log(`  Sección ${sec.code}:`, sec)
        console.log(`    - offeringId: ${sec.offeringId}`)
        console.log(`    - offering objeto completo:`, sec.offering)
        console.log(`    - offering.semesterId: ${sec.offering?.semesterId}`)
        console.log(`    - offering.semester?.id: ${sec.offering?.semester?.id}`)
      })
      
      setOfferings(offRes.data || [])
      setSections(secRes.data || [])
    } catch (err) {
      console.error('Error cargando secciones:', err)
    } finally {
      setLoading(false)
    }
  }

  const checkConflicts = () => {
    const newConflicts = []
    
    if (form.teacherId && form.timeslotId) {
      const teacherConflict = sections.find(s => 
        s.id !== editingSection?.id &&
        s.teacher?.id === form.teacherId &&
        s.assigned_timeslot?.id === form.timeslotId
      )
      
      if (teacherConflict) {
        newConflicts.push({
          type: 'teacher',
          message: `El profesor ya está asignado a otra sección (${teacherConflict.code}) en este horario`
        })
      }
    }
    
    if (form.roomId && form.timeslotId) {
      const roomConflict = sections.find(s => 
        s.id !== editingSection?.id &&
        s.assigned_room?.id === form.roomId &&
        s.assigned_timeslot?.id === form.timeslotId
      )
      
      if (roomConflict) {
        newConflicts.push({
          type: 'room',
          message: `El aula ya está ocupada por otra sección (${roomConflict.code}) en este horario`
        })
      }
    }
    
    if (form.roomId && form.capacity) {
      const selectedRoom = rooms.find(r => r.id === form.roomId)
      if (selectedRoom && Number(form.capacity) > selectedRoom.capacity) {
        newConflicts.push({
          type: 'capacity',
          message: `La capacidad de la sección (${form.capacity}) excede la capacidad del aula (${selectedRoom.capacity})`
        })
      }
    }
    
    setConflicts(newConflicts)
    return newConflicts
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const currentConflicts = checkConflicts()
    if (currentConflicts.length > 0) {
      const userConfirm = window.confirm(
        '⚠️ Se detectaron conflictos:\n\n' + 
        currentConflicts.map(c => `• ${c.message}`).join('\n') + 
        '\n\n¿Deseas guardar de todos modos?'
      )
      if (!userConfirm) return
    }
    
    setLoading(true)
    
    try {
      const payload = {
        offeringId: String(form.offeringId),
        code: form.code,
        capacity: Number(form.capacity),
        teacherId: form.teacherId ? String(form.teacherId) : undefined,
        assignedRoomId: form.roomId ? String(form.roomId) : undefined,
        assignedTimeslotId: form.timeslotId ? String(form.timeslotId) : undefined
      }

      if (editingSection) {
        await api.patch(`/sections/${editingSection.id}`, payload)
        setNotification({ type: 'success', message: 'Sección actualizada exitosamente.', visible: true })
      } else {
        await api.post('/sections', payload)
        setNotification({ type: 'success', message: 'Sección creada exitosamente.', visible: true })
      }

      setShowModal(false)
      resetForm()
      await loadSections()
    } catch (err) {
      console.error('❌ Error guardando sección:', err)
      setNotification({ type: 'error', message: 'Error: ' + (err.response?.data?.message || err.message), visible: true })
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (section) => {
    setEditingSection(section)
    setForm({
      offeringId: section.offering?.id || '',
      code: section.code || '',
      capacity: section.capacity || '',
      teacherId: section.teacher?.id || '',
      roomId: section.assigned_room?.id || '',
      timeslotId: section.assigned_timeslot?.id || ''
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar esta sección?')) return
    
    try {
      await api.delete(`/sections/${id}`)
      setNotification({ type: 'success', message: 'Sección eliminada correctamente.', visible: true })
      loadSections()
    } catch (err) {
      console.error('Error eliminando:', err)
      setNotification({ type: 'error', message: 'Error al eliminar la sección.', visible: true })
    }
  }

  const resetForm = () => {
    setForm({
      offeringId: '',
      code: '',
      capacity: '',
      teacherId: '',
      roomId: '',
      timeslotId: ''
    })
    setEditingSection(null)
    setConflicts([])
  }

  const getStatus = (section) => {
    const hasTeacher = !!section.teacher
    const hasRoom = !!section.assigned_room
    const hasTime = !!section.assigned_timeslot
    
    if (hasTeacher && hasRoom && hasTime) {
      return { label: 'Completa', color: 'green', icon: CheckCircle }
    }
    if (hasTeacher || hasRoom || hasTime) {
      return { label: 'Parcial', color: 'amber', icon: AlertTriangle }
    }
    return { label: 'Sin asignar', color: 'red', icon: Clock }
  }

  const filteredSections = sections.filter(s => {
    // El offering viene dentro de la sección con su semesterId
    const match = String(s.offering?.semesterId) === String(selectedSemester)
    return match
  })

  // Log de debug (solo cuando cambian los datos)
  console.log('🎯 Filtrado:', {
    totalSections: sections.length,
    filteredSections: filteredSections.length,
    selectedSemester: selectedSemester,
    sectionsDetail: sections.map(s => ({
      code: s.code,
      offeringSemesterId: s.offering?.semesterId,
      match: String(s.offering?.semesterId) === String(selectedSemester)
    }))
  })

  const stats = {
    total: filteredSections.length,
    complete: filteredSections.filter(s => getStatus(s).label === 'Completa').length,
    partial: filteredSections.filter(s => getStatus(s).label === 'Parcial').length,
    unassigned: filteredSections.filter(s => getStatus(s).label === 'Sin asignar').length
  }

  return (
    <div className="space-y-6 relative">
      {/* Notificación global */}
      {notification.visible && (
        <div className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-xl shadow-lg font-semibold flex items-center gap-3 text-white ${
          notification.type === 'success' ? 'bg-green-600' : notification.type === 'error' ? 'bg-red-600' : 'bg-amber-500'
        }`}>
          {notification.type === 'success' && <CheckCircle size={20} />}
          {notification.type === 'error' && <AlertTriangle size={20} />}
          {notification.type === 'warning' && <AlertTriangle size={20} />}
          <span>{notification.message}</span>
          <button className="ml-4 px-2 py-1 bg-white/20 rounded" onClick={() => setNotification({ ...notification, visible: false })}>Cerrar</button>
        </div>
      )}

      {/* Botón flotante de conflictos (solo si no hay modal abierto) */}
      {conflicts.length > 0 && !showModal && (
        <button
          className="fixed right-6 bottom-8 z-50 bg-amber-500 hover:bg-amber-600 text-white rounded-full shadow-lg flex items-center gap-2 px-5 py-3 font-semibold text-base animate-bounce"
          onClick={() => setShowConflictsModal(true)}
          title="Ver conflictos y sugerencias"
        >
          <AlertTriangle size={22} className="mr-1" />
          {conflicts.length} Conflicto{conflicts.length > 1 ? 's' : ''}
        </button>
      )}

      {/* Modal de conflictos y sugerencias */}
      {showConflictsModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-7 relative">
            <button
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-700 text-xl font-bold"
              onClick={() => setShowConflictsModal(false)}
              title="Cerrar"
            >
              ×
            </button>
            <h3 className="text-lg font-bold text-blue-900 mb-2 flex items-center gap-2">
              <AlertTriangle size={20} className="text-amber-600" />
              Conflictos y Sugerencias
            </h3>
            <ul className="space-y-2 mb-4">
              {conflicts.map((conflict, idx) => (
                <li key={idx} className="text-amber-700 text-sm flex gap-2 items-start">
                  <AlertTriangle size={16} className="mt-0.5" />
                  <span>{conflict.message}</span>
                </li>
              ))}
            </ul>
            <div className="mt-2 text-xs text-blue-700">
              <b>Sugerencias:</b>
              <ul className="list-disc list-inside mt-1">
                <li>Verifica disponibilidad de docentes y aulas.</li>
                <li>Evita asignar horarios saturados.</li>
                <li>Resuelve conflictos antes de guardar para evitar problemas futuros.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
      {/* Header */}
      <div className="bg-gradient-to-br from-slate-700 via-blue-800 to-blue-900 text-white p-8 rounded-2xl shadow-xl">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
            <Calendar size={32} />
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">Planificador Académico</h1>
            <p className="text-blue-100 mt-1">Vista unificada de planificación - Asigna todo en un solo lugar</p>
          </div>
          <div className="hidden lg:block bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
            <div className="flex items-start gap-3">
              <Info className="text-cyan-300 flex-shrink-0 mt-0.5" size={20} />
              <div className="text-sm">
                <p className="font-semibold mb-1">Flujo simplificado:</p>
                <ol className="space-y-1 text-blue-100">
                  <li>1. Selecciona el semestre</li>
                  <li>2. Crea o edita una sección</li>
                  <li>3. Asigna profesor, aula y horario</li>
                  <li>4. El sistema detecta conflictos automáticamente</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4 mt-6">
          <label className="text-sm font-semibold">Semestre:</label>
          <select
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
            className="px-4 py-2 rounded-lg bg-white/10 border-2 border-white/20 text-white backdrop-blur-sm focus:border-cyan-400 outline-none"
          >
            {semesters.map(s => (
              <option key={s.id} value={s.id} className="text-gray-900">
                {s.name}
              </option>
            ))}
          </select>
          
          <button
            onClick={() => setShowModal(true)}
            className="ml-auto px-6 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
          >
            <Plus size={20} />
            Nueva Sección
          </button>
          
          <button
            onClick={() => setShowHelp(!showHelp)}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg font-semibold transition-all border border-white/20 flex items-center gap-2"
            title="Ayuda"
          >
            <HelpCircle size={20} />
          </button>
        </div>

        {filteredSections.length > 0 && (
          <div className="mt-6 grid grid-cols-4 gap-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-white/20">
              <div className="text-2xl font-bold">{stats.total}</div>
              <div className="text-xs text-blue-100">Total Secciones</div>
            </div>
            <div className="bg-green-500/20 backdrop-blur-sm rounded-lg p-3 border border-green-400/30">
              <div className="text-2xl font-bold text-green-100">{stats.complete}</div>
              <div className="text-xs text-green-100">Completas</div>
            </div>
            <div className="bg-amber-500/20 backdrop-blur-sm rounded-lg p-3 border border-amber-400/30">
              <div className="text-2xl font-bold text-amber-100">{stats.partial}</div>
              <div className="text-xs text-amber-100">Parciales</div>
            </div>
            <div className="bg-red-500/20 backdrop-blur-sm rounded-lg p-3 border border-red-400/30">
              <div className="text-2xl font-bold text-red-100">{stats.unassigned}</div>
              <div className="text-xs text-red-100">Sin Asignar</div>
            </div>
          </div>
        )}
      </div>

      {/* Panel de Ayuda */}
      {showHelp && (
        <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6">
          <h3 className="text-xl font-bold text-blue-900 mb-4 flex items-center gap-2">
            <Info size={24} />
            Guía de Uso - Planificador Académico
          </h3>
          
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-blue-800 mb-2">¿Qué es esto?</h4>
              <p className="text-sm text-gray-700">
                Esta vista unificada te permite crear y gestionar secciones de cursos en un solo lugar.
                Ya no necesitas navegar entre múltiples pestañas: aquí asignas profesor, aula y horario simultáneamente.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-blue-800 mb-2">Estados de sección:</h4>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="flex items-center gap-2 p-2 bg-green-50 rounded border border-green-200">
                  <CheckCircle size={16} className="text-green-600" />
                  <div>
                    <div className="font-semibold text-green-700">Completa</div>
                    <div className="text-xs text-green-600">Tiene profesor, aula y horario</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-2 bg-amber-50 rounded border border-amber-200">
                  <AlertTriangle size={16} className="text-amber-600" />
                  <div>
                    <div className="font-semibold text-amber-700">Parcial</div>
                    <div className="text-xs text-amber-600">Falta asignar algunos recursos</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-2 bg-red-50 rounded border border-red-200">
                  <Clock size={16} className="text-red-600" />
                  <div>
                    <div className="font-semibold text-red-700">Sin asignar</div>
                    <div className="text-xs text-red-600">No tiene recursos asignados</div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-blue-800 mb-2">Tips:</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                <li>Puedes crear secciones sin asignar recursos y completarlas después</li>
                <li>El sistema te advertirá sobre conflictos pero te permite guardar de todos modos</li>
                <li>Usa "Configuración de Semestres/Ofertas" solo para setup inicial</li>
                <li>Las estadísticas en el encabezado muestran el progreso de planificación</li>
              </ul>
            </div>
          </div>

          <button
            onClick={() => setShowHelp(false)}
            className="mt-4 w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-all"
          >
            Entendido
          </button>
        </div>
      )}

      {/* Tabla */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-slate-700 to-blue-800 text-white">
                <th className="px-6 py-4 text-left text-sm font-semibold">Curso</th>
                <th className="px-6 py-4 text-left text-sm font-semibold">Sección</th>
                <th className="px-6 py-4 text-left text-sm font-semibold">Capacidad</th>
                <th className="px-6 py-4 text-left text-sm font-semibold">Profesor</th>
                <th className="px-6 py-4 text-left text-sm font-semibold">Aula</th>
                <th className="px-6 py-4 text-left text-sm font-semibold">Horario</th>
                <th className="px-6 py-4 text-left text-sm font-semibold">Estado</th>
                <th className="px-6 py-4 text-center text-sm font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
                    <p className="mt-2">Cargando...</p>
                  </td>
                </tr>
              ) : filteredSections.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                    <Calendar size={48} className="mx-auto text-gray-300 mb-3" />
                    <p className="font-semibold">No hay secciones en este semestre</p>
                    <p className="text-sm mt-1">Crea una nueva sección para comenzar</p>
                  </td>
                </tr>
              ) : (
                filteredSections.map((section, idx) => {
                  const status = getStatus(section)
                  const StatusIcon = status.icon
                  
                  return (
                    <tr key={section.id} className={`border-b hover:bg-blue-50 transition-colors ${idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {section.offering?.course?.name || '—'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full font-semibold">
                          {section.code}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">{section.capacity}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        <div className="flex items-center gap-2">
                          <User size={16} className="text-gray-400" />
                          {section.teacher?.name || <span className="text-gray-400">Sin asignar</span>}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        <div className="flex items-center gap-2">
                          <DoorOpen size={16} className="text-gray-400" />
                          {section.assigned_room?.name || <span className="text-gray-400">Sin asignar</span>}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        <div className="flex items-center gap-2">
                          <Clock size={16} className="text-gray-400" />
                          {section.assigned_timeslot 
                            ? `${section.assigned_timeslot.startTime || section.assigned_timeslot.start_time} - ${section.assigned_timeslot.endTime || section.assigned_timeslot.end_time}`
                            : <span className="text-gray-400">Sin asignar</span>
                          }
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div className={`flex items-center gap-2 px-3 py-1 rounded-full bg-${status.color}-100 text-${status.color}-700 w-fit`}>
                          <StatusIcon size={16} />
                          <span className="font-semibold">{status.label}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleEdit(section)}
                            className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg transition-all"
                            title="Editar"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(section.id)}
                            className="p-2 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg transition-all"
                            title="Eliminar"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-auto">
            <div className="sticky top-0 bg-gradient-to-r from-slate-700 to-blue-800 text-white p-6 rounded-t-2xl">
              <h2 className="text-2xl font-bold">
                {editingSection ? 'Editar Sección' : 'Nueva Sección'}
              </h2>
              <p className="text-blue-100 text-sm mt-1">
                Configura todos los recursos en un solo lugar
              </p>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Curso / Oferta Académica *
                </label>
                <select
                  value={form.offeringId}
                  onChange={(e) => setForm({ ...form, offeringId: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  required
                >
                  <option value="">Seleccione un curso</option>
                  {offerings.map(o => (
                    <option key={o.id} value={o.id}>
                      {o.course?.name} ({o.course?.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Código de Sección *
                  </label>
                  <input
                    type="text"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="Ej: A1, B2"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Capacidad *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={form.capacity}
                    onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                    placeholder="Ej: 30"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Profesor
                </label>
                <select
                  value={form.teacherId}
                  onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="">Sin asignar</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.name} {t.specialty ? `- ${t.specialty}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Aula
                  </label>
                  <select
                    value={form.roomId}
                    onChange={(e) => setForm({ ...form, roomId: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  >
                    <option value="">Sin asignar</option>
                    {rooms.map(r => (
                      <option key={r.id} value={r.id}>
                        {r.name} (Cap: {r.capacity})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Horario
                  </label>
                  <select
                    value={form.timeslotId}
                    onChange={(e) => setForm({ ...form, timeslotId: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  >
                    <option value="">Sin asignar</option>
                    {timeslots.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.startTime || t.start_time} - {t.endTime || t.end_time}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {conflicts.length > 0 && (
                <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="text-amber-600 mt-0.5" size={20} />
                    <div>
                      <h4 className="font-semibold text-amber-800 mb-2">Conflictos detectados:</h4>
                      <ul className="space-y-1">
                        {conflicts.map((conflict, idx) => (
                          <li key={idx} className="text-sm text-amber-700">
                            • {conflict.message}
                          </li>
                        ))}
                      </ul>
                      <p className="text-xs text-amber-600 mt-2">
                        Puedes guardar de todos modos, pero se recomienda resolver estos conflictos.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false)
                    resetForm()
                  }}
                  className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className={`flex-1 px-6 py-3 bg-gradient-to-r from-slate-700 to-blue-800 hover:from-slate-800 hover:to-blue-900 text-white rounded-xl font-semibold transition-all shadow-lg disabled:opacity-50 ${
                    conflicts.length > 0 ? 'ring-2 ring-amber-400' : ''
                  }`}
                >
                  {loading ? 'Guardando...' : editingSection ? 'Actualizar' : 'Crear Sección'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
