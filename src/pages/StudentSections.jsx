import React, { useEffect, useState } from 'react'
import {
  getStudentSections,
  createStudentSection,
  deleteStudentSection,
} from '../api/studentSections'
import api from '../api/axios'
import Button from '../components/Button'
import Table from '../components/Table'
import Modal from '../components/Modal'
import SectionTitle from '../components/SectionTitle'
import { GraduationCap, Edit2, Trash2 } from 'lucide-react'

export default function StudentSections() {
  const [relations, setRelations] = useState([])
  const [students, setStudents] = useState([])
  const [sections, setSections] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({ studentId: '', sectionId: '' })

  // 🔹 Cargar asignaciones
  const loadRelations = async () => {
    try {
      setLoading(true)
      const { data } = await getStudentSections()
      setRelations(data || [])
    } catch (err) {
      console.error('Error al obtener asignaciones:', err)
      alert('❌ No se pudieron cargar las asignaciones.')
    } finally {
      setLoading(false)
    }
  }

  // 🔹 Cargar estudiantes y secciones
  const loadData = async () => {
    try {
      const [studentsRes, sectionsRes] = await Promise.all([
        api.get('/students'),
        api.get('/sections'),
      ])
      setStudents(studentsRes.data || [])
      setSections(sectionsRes.data || [])
    } catch (err) {
      console.error('Error cargando estudiantes o secciones:', err)
      alert('⚠️ Error al cargar datos de estudiantes o secciones.')
    }
  }

  useEffect(() => {
    loadData()
    loadRelations()
  }, [])

  // 🔹 Validar
  const validateForm = () => {
    if (!form.studentId) return alert('⚠️ Debes seleccionar un estudiante.')
    if (!form.sectionId) return alert('⚠️ Debes seleccionar una sección.')

    // Evitar duplicados
    const exists = relations.some(
      (r) =>
        r.student?.id === form.studentId &&
        r.section?.id === form.sectionId &&
        (!editing || r.id !== editing.id)
    )
    if (exists) {
      alert('⚠️ Este estudiante ya está asignado a esa sección.')
      return false
    }
    return true
  }

  // 🔹 Crear o actualizar
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    try {
      if (editing) {
        await deleteStudentSection(editing.id)
        await createStudentSection(form)
        alert('✏️ Asignación actualizada correctamente.')
      } else {
        await createStudentSection(form)
        alert('✅ Estudiante asignado correctamente.')
      }

      setForm({ studentId: '', sectionId: '' })
      setShowModal(false)
      setEditing(null)
      loadRelations()
    } catch (err) {
      console.error('Error al guardar asignación:', err)
      const msg = err.response?.data?.message || err.message || 'Error desconocido'
      alert(`❌ No se pudo guardar la asignación. ${msg}`)
    }
  }

  // 🔹 Editar
  const handleEdit = (relation) => {
    setEditing(relation)
    setForm({
      studentId: relation.student?.id || '',
      sectionId: relation.section?.id || '',
    })
    setShowModal(true)
  }

  // 🔹 Eliminar
  const handleDelete = async (id) => {
    if (!window.confirm('🗑️ ¿Seguro que deseas eliminar esta asignación?')) return
    try {
      await deleteStudentSection(id)
      alert('🗑️ Asignación eliminada correctamente.')
      loadRelations()
    } catch (err) {
      console.error('Error al eliminar asignación:', err)
      const msg = err.response?.data?.message || err.message || 'Error desconocido'
      alert(`❌ No se pudo eliminar la asignación. ${msg}`)
    }
  }

  // 🔹 Renderizar acciones (botones estilizados)
  const renderActions = (relation) => (
    <div className="flex gap-2 justify-center">
      <button
        onClick={() => handleEdit(relation)}
        className="p-2 rounded-lg bg-white shadow-sm hover:shadow-md border border-blue-100 text-blue-600"
        title="Editar asignación"
      >
        <Edit2 size={16} />
      </button>
      <button
        onClick={() => handleDelete(relation.id)}
        className="p-2 rounded-lg bg-white shadow-sm hover:shadow-md border border-red-100 text-red-600"
        title="Eliminar asignación"
      >
        <Trash2 size={16} />
      </button>
    </div>
  )

  // 🔹 Filtro de búsqueda
  const filteredRelations = relations.filter(
    (r) =>
      r.student?.name?.toLowerCase().includes(search.toLowerCase()) ||
      r.section?.code?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-6 animate-fadeIn">
      {/* Encabezado tipo sección (alineado con Gestión de Docentes) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-600/10 rounded-xl">
            <GraduationCap size={32} className="text-blue-700" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-blue-900">Asignaciones de Estudiantes</h1>
            <p className="text-blue-700 text-sm mt-1">Gestiona la asignación de estudiantes a secciones</p>
          </div>
        </div>
        <Button
          onClick={() => {
            setShowModal(true)
            setEditing(null)
            setForm({ studentId: '', sectionId: '' })
          }}
          className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2 shadow-lg"
        >
          <GraduationCap size={18} />
          Nueva Asignación
        </Button>
      </div>

      {/* Tabla de asignaciones */}
      {loading ? (
        <div className="text-center py-8 text-gray-500 animate-pulse">
          Cargando asignaciones...
        </div>
      ) : filteredRelations.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-xl shadow-sm text-gray-500">
          No hay asignaciones registradas o no coinciden con la búsqueda.
        </div>
      ) : (
        <div className="bg-white shadow-md rounded-xl overflow-hidden">
          <Table
            headers={['Estudiante', 'Sección', 'Acciones']}
            data={filteredRelations.map((r) => [
              r.student?.name || '—',
              r.section?.code || '—',
              renderActions(r),
            ])}
          />
        </div>
      )}

      {/* Modal Crear/Editar Asignación */}
      <Modal
        open={showModal}
        title={editing ? 'Editar Asignación' : 'Nueva Asignación'}
        onClose={() => {
          setShowModal(false)
          setEditing(null)
        }}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-blue-900">Selección de Estudiante</h3>
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                Estudiante
                <span className="text-red-500">*</span>
              </label>
              <select
                value={form.studentId}
                onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors hover:border-blue-400"
                required
              >
                <option value="">Seleccionar estudiante</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.email || 'Sin correo'})
                  </option>
                ))}
              </select>
              <span className="text-xs text-gray-500 font-normal">Selecciona el estudiante a asignar</span>
            </div>
          </div>

          <div className="space-y-4 border-t-2 border-gray-100 pt-4">
            <h3 className="text-sm font-bold text-blue-900">Asignación de Sección</h3>
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                Sección
                <span className="text-red-500">*</span>
              </label>
              <select
                value={form.sectionId}
                onChange={(e) => setForm({ ...form, sectionId: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors hover:border-blue-400"
                required
              >
                <option value="">Seleccionar sección</option>
                {sections.map((sec) => (
                  <option key={sec.id} value={sec.id}>
                    {sec.code} (Cupo: {sec.capacity})
                  </option>
                ))}
              </select>
              <span className="text-xs text-gray-500 font-normal">Selecciona la sección en la que se matriculará</span>
            </div>
          </div>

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
              {editing ? 'Actualizar Asignación' : 'Asignar Estudiante'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
