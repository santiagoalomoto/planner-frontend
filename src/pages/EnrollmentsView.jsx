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

  // ­ƒö╣ Cargar datos iniciales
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

  // ­ƒö╣ Manejo de cambio en selects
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

  // ­ƒö╣ Guardar o actualizar inscripci├│n
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.studentId || !form.offeringId || !form.sectionId) {
      setError('ÔÜá´©Å Debes seleccionar estudiante, oferta y secci├│n.')
      return
    }

    try {
      if (editing) {
        await api.patch(`/enrollments/${editing.id}`, form)
        alert('Ô£Å´©Å Inscripci├│n actualizada correctamente.')
      } else {
        await api.post('/enrollments', form)
        alert('Ô£à Inscripci├│n creada exitosamente.')
      }
      setForm({ studentId: '', offeringId: '', sectionId: '' })
      setEditing(null)
      setFilteredSections([])
      setFilteredStudents([])
      setShowModal(false)
      fetchData()
    } catch (err) {
      console.error('Error al guardar:', err)
      let msg = 'ÔØî Error desconocido al guardar.'
      if (err.response?.data?.message) msg = err.response.data.message
      setError(msg)
    }
  }

  // ­ƒö╣ Editar
  const handleEdit = (enrollment) => {
    setEditing(enrollment)
    setForm({
      studentId: enrollment.student?.id || '',
      offeringId: enrollment.offering?.id || '',
      sectionId: enrollment.section?.id || '',
    })
    setShowModal(true)
  }

  // ­ƒö╣ Eliminar
  const handleDelete = async (id) => {
    if (!window.confirm('­ƒùæ´©Å ┬┐Eliminar inscripci├│n?')) return
    try {
      await api.delete(`/enrollments/${id}`)
      alert('­ƒùæ´©Å Inscripci├│n eliminada correctamente.')
      fetchData()
    } catch (err) {
      console.error('Error al eliminar:', err)
      setError('ÔØî No se pudo eliminar la inscripci├│n.')
    }
  }

  // ­ƒö╣ Estado visual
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
            headers={['Estudiante', 'Curso', 'Secci├│n', 'Estado', 'Acciones']}
            data={enrollments.map((e) => [
              e.student?.name || 'ÔÇö',
              e.offering?.course?.name || 'ÔÇö',
              e.section?.code || 'ÔÇö',
              renderStatus(e.status || 'active'),
              renderActions(e),
            ])}
          />
        </div>
      )}

      {/* ­ƒö╣ Modal Crear/Editar */}
      <Modal
        open={showModal}
        title={editing ? 'Editar Inscripci├│n' : 'Nueva Inscripci├│n'}
        onClose={() => {
          setShowModal(false)
          setEditing(null)
        }}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Oferta */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-600">Oferta</label>
            <select
              name="offeringId"
              value={form.offeringId}
              onChange={handleChange}
              required
              className="w-full border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-100 p-2 rounded-md"
            >
              <option value="">Seleccione una oferta</option>
              {offerings.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.course?.name || `Oferta ${o.id}`}
                </option>
              ))}
            </select>
          </div>

          {/* Estudiante */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-600">Estudiante</label>
            <select
              name="studentId"
              value={form.studentId}
              onChange={handleChange}
              required
              disabled={!form.offeringId || filteredStudents.length === 0}
              className="w-full border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-100 p-2 rounded-md"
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
          </div>

          {/* Secci├│n */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-600">Secci├│n</label>
            <select
              name="sectionId"
              value={form.sectionId}
              onChange={handleChange}
              required
              disabled={!form.offeringId || filteredSections.length === 0}
              className="w-full border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-100 p-2 rounded-md"
            >
              <option value="">
                {filteredSections.length === 0
                  ? 'No hay secciones disponibles'
                  : 'Seleccione una secci├│n'}
              </option>
              {filteredSections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} (Cupos restantes: {s.remainingSeats})
                </option>
              ))}
            </select>
          </div>

          {error && <p className="text-red-500 text-sm font-medium">{error}</p>}

          <Button
            type="submit"
            className={`w-full ${
              editing ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-blue-600 hover:bg-blue-700'
            } transition`}
          >
            {editing ? 'Actualizar' : 'Guardar'}
          </Button>
        </form>
      </Modal>
    </div>
  )
}
