import React, { useEffect, useState } from 'react'
import api from '../api/axios'
import Button from '../components/Button'
import Table from '../components/Table'
import Modal from '../components/Modal'
import { UserCheck, Edit2, Trash2 } from 'lucide-react'

export default function Enrollments() {
  const [enrollments, setEnrollments] = useState([])
  const [students, setStudents] = useState([])
  const [offerings, setOfferings] = useState([])
  const [sections, setSections] = useState([])
  const [filteredSections, setFilteredSections] = useState([])
  const [filteredStudents, setFilteredStudents] = useState([])

  const [form, setForm] = useState({ studentId: '', offeringId: '', sectionId: '' })
  const [editing, setEditing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [error, setError] = useState('')

  // Cargar datos iniciales
  const fetchData = async () => {
    setLoading(true)
    try {
      const [enrRes, stuRes, offRes, secRes] = await Promise.all([
        api.get('/enrollments'),
        api.get('/students'),
        api.get('/offerings'),
        api.get('/sections'),
      ])
      setEnrollments(enrRes.data)
      setStudents(stuRes.data)
      setOfferings(offRes.data)
      setSections(secRes.data)
    } catch (err) {
      console.error('Error al cargar datos:', err)
      setError('No se pudieron cargar los datos.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Manejo de cambio en selects
  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))

    if (name === 'offeringId') {
      const filteredSec = sections
        .map((s) => {
          const maxCap = s.assigned_room?.capacity ?? s.capacity ?? 0
          const currentEnrollments = enrollments.filter((enr) => enr.section?.id === s.id).length
          const remainingSeats = maxCap - currentEnrollments
          return { ...s, remainingSeats }
        })
        .filter((s) => s.offering?.id === value && s.remainingSeats > 0)

      setFilteredSections(filteredSec)
      setForm((prev) => ({ ...prev, sectionId: '' }))

      const enrolledStudentIds = enrollments
        .filter((enr) => enr.offering?.id === value)
        .map((enr) => enr.student?.id)

      const filteredStu = students.filter((s) => !enrolledStudentIds.includes(s.id))
      setFilteredStudents(filteredStu)
      setForm((prev) => ({ ...prev, studentId: '' }))
    }
  }

  // Guardar o actualizar inscripción
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.studentId || !form.offeringId || !form.sectionId) {
      setError('Debes seleccionar estudiante, oferta y sección.')
      return
    }

    try {
      if (editing) {
        await api.patch(`/enrollments/${editing.id}`, form)
        alert('Inscripción actualizada correctamente.')
      } else {
        await api.post('/enrollments', form)
        alert('Inscripción creada exitosamente.')
      }
      setForm({ studentId: '', offeringId: '', sectionId: '' })
      setEditing(null)
      setFilteredSections([])
      setFilteredStudents([])
      setShowModal(false)
      fetchData()
    } catch (err) {
      console.error('Error al guardar:', err)
      let msg = 'Error desconocido al guardar.'
      if (err.response?.data?.message) msg = err.response.data.message
      setError(msg)
    }
  }

  // Editar
  const handleEdit = (enrollment) => {
    setEditing(enrollment)
    setForm({
      studentId: enrollment.student?.id || '',
      offeringId: enrollment.offering?.id || '',
      sectionId: enrollment.section?.id || '',
    })
    setShowModal(true)
  }

  // Eliminar
  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar inscripción?')) return
    try {
      await api.delete(`/enrollments/${id}`)
      alert('Inscripción eliminada correctamente.')
      fetchData()
    } catch (err) {
      console.error('Error al eliminar:', err)
      setError('No se pudo eliminar la inscripción.')
    }
  }

  // Estado visual
  const renderStatus = (status) => {
    const base = 'px-3 py-1 rounded-full text-xs font-semibold'
    switch (status) {
      case 'active':
        return <span className={`${base} bg-green-100 text-green-700`}>Activa</span>
      case 'inactive':
        return <span className={`${base} bg-red-100 text-red-700`}>Inactiva</span>
      default:
        return <span className={`${base} bg-gray-200 text-gray-700`}>{status}</span>
    }
  }

  // Acciones
  const renderActions = (enr) => (
    <div className="flex justify-center gap-2">
      <button
        onClick={() => handleEdit(enr)}
        className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg transition-all"
        title="Editar inscripción"
      >
        <Edit2 size={16} />
      </button>
      <button
        onClick={() => handleDelete(enr.id)}
        className="p-2 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg transition-all"
        title="Eliminar inscripción"
      >
        <Trash2 size={16} />
      </button>
    </div>
  )

  return (
    <div className="animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-600/10 rounded-xl">
            <UserCheck size={32} className="text-blue-700" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-blue-900 flex items-center gap-2">
              Inscripciones
            </h1>
            <p className="text-blue-700 text-sm mt-1">Maneja matrículas de estudiantes</p>
          </div>
        </div>
        <Button
          onClick={() => {
            setShowModal(true)
            setEditing(null)
            setForm({ studentId: '', offeringId: '', sectionId: '' })
          }}
          className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2 shadow-lg"
        >
          <UserCheck size={18} />
          Nueva Inscripción
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-500 animate-pulse">
          Cargando inscripciones...
        </div>
      ) : enrollments.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-xl shadow-sm text-gray-500">
          No hay inscripciones registradas todav├¡a.
        </div>
      ) : (
        <div className="bg-white shadow-md rounded-xl overflow-hidden">
          <Table
            headers={['Estudiante', 'Curso', 'Sección', 'Estado', 'Acciones']}
            data={enrollments.map((e) => [
              e.student?.name || '—',
              e.offering?.course?.name || '—',
              e.section?.code || '—',
              renderStatus(e.status || 'active'),
              renderActions(e),
            ])}
          />
        </div>
      )}

      {/* Modal Crear/Editar */}
      <Modal
        open={showModal}
        title={editing ? 'Editar Inscripción' : 'Nueva Inscripción'}
        onClose={() => {
          setShowModal(false)
          setEditing(null)
        }}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Sección: Selección de Oferta */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-blue-900">Selección de Oferta</h3>
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                Oferta
                <span className="text-red-500">*</span>
              </label>
              <select
                name="offeringId"
                value={form.offeringId}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors hover:border-blue-400"
              >
                <option value="">Seleccione una oferta</option>
                {offerings.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.course?.name || `Oferta ${o.id}`}
                  </option>
                ))}
              </select>
              <span className="text-xs text-gray-500 font-normal">Selecciona el curso ofrecido en este período</span>
            </div>
          </div>

          {/* Sección: Asignación */}
          <div className="space-y-4 border-t-2 border-gray-100 pt-4">
            <h3 className="text-sm font-bold text-blue-900">Asignación</h3>
            
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                Estudiante
                <span className="text-red-500">*</span>
              </label>
              <select
                name="studentId"
                value={form.studentId}
                onChange={handleChange}
                required
                disabled={!form.offeringId || filteredStudents.length === 0}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors hover:border-blue-400 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <option value="">
                  {filteredStudents.length === 0
                    ? 'No hay estudiantes disponibles'
                    : 'Seleccione un estudiante'}
                </option>
                {filteredStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <span className="text-xs text-gray-500 font-normal">Solo se muestran estudiantes sin inscripción en esta oferta</span>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                Sección
                <span className="text-red-500">*</span>
              </label>
              <select
                name="sectionId"
                value={form.sectionId}
                onChange={handleChange}
                required
                disabled={!form.offeringId || filteredSections.length === 0}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors hover:border-blue-400 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <option value="">
                  {filteredSections.length === 0
                    ? 'No hay secciones disponibles'
                    : 'Seleccione una sección'}
                </option>
                {filteredSections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} (Cupos restantes: {s.remainingSeats})
                  </option>
                ))}
              </select>
              <span className="text-xs text-gray-500 font-normal">Solo se muestran secciones con cupos disponibles</span>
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
              {editing ? 'Actualizar Inscripción' : 'Crear Inscripción'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
