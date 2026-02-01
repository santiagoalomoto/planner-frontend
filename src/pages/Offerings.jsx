import React, { useEffect, useState } from 'react'
import api from '../api/axios'
import Button from '../components/Button'
import Table from '../components/Table'
import Modal from '../components/Modal'
import SectionTitle from '../components/SectionTitle'
import { BookOpen, Plus, Edit2, Trash2 } from 'lucide-react'

export default function Offerings() {
  const [offerings, setOfferings] = useState([])
  const [courses, setCourses] = useState([])
  const [semesters, setSemesters] = useState([])
  const [teachers, setTeachers] = useState([])

  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)

  const [form, setForm] = useState({
    courseId: '',
    semesterId: '',
    teacherId: '',
    expected_students: '',
  })

  // 🔹 Cargar datos
  const fetchData = async () => {
    setLoading(true)
    try {
      const [offeringsRes, coursesRes, semestersRes, teachersRes] = await Promise.all([
        api.get('/offerings'),
        api.get('/courses'),
        api.get('/semesters'),
        api.get('/teachers'),
      ])
      setOfferings(offeringsRes.data)
      setCourses(coursesRes.data)
      setSemesters(semestersRes.data)
      setTeachers(teachersRes.data)
    } catch (err) {
      console.error('Error cargando datos:', err)
      alert('❌ No se pudieron cargar las ofertas.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // 🔹 Validación
  const validateForm = () => {
    if (!form.courseId.trim() || !form.semesterId.trim()) {
      alert('⚠️ Los campos de curso y semestre son obligatorios.')
      return false
    }
    if (form.expected_students && isNaN(form.expected_students)) {
      alert('⚠️ El número de estudiantes esperados debe ser un número.')
      return false
    }
    return true
  }

  // 🔹 Guardar (crear o actualizar)
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    const payload = {
      courseId: form.courseId,
      semesterId: form.semesterId,
      teacherId: form.teacherId || null,
      expected_students: Number(form.expected_students) || 0,
    }

    try {
      if (editing) {
        await api.patch(`/offerings/${editing.id}`, payload)
        alert('✏️ Oferta actualizada correctamente.')
      } else {
        await api.post('/offerings', payload)
        alert('✅ Oferta creada exitosamente.')
      }
      setShowModal(false)
      setEditing(null)
      setForm({ courseId: '', semesterId: '', teacherId: '', expected_students: '' })
      fetchData()
    } catch (err) {
      console.error('Error al guardar oferta:', err)
      alert('❌ No se pudo guardar la oferta.')
    }
  }

  // 🔹 Editar
  const handleEdit = (off) => {
    setEditing(off)
    setForm({
      courseId: off.course?.id || '',
      semesterId: off.semester?.id || '',
      teacherId: off.teacher?.id || '',
      expected_students: off.expected_students || '',
    })
    setShowModal(true)
  }

  // 🔹 Eliminar
  const handleDelete = async (id) => {
    if (!window.confirm('🗑️ ¿Seguro que deseas eliminar esta oferta?')) return
    try {
      await api.delete(`/offerings/${id}`)
      alert('🗑️ Oferta eliminada correctamente.')
      fetchData()
    } catch (err) {
      console.error('Error al eliminar oferta:', err)
      alert('❌ No se pudo eliminar la oferta.')
    }
  }

  // 🔹 Estado visual
  const renderStatus = (status) => {
    const base = 'px-3 py-1 rounded-full text-xs font-semibold'
    switch (status) {
      case 'active':
        return <span className={`${base} bg-green-100 text-green-700`}>Activo</span>
      case 'inactive':
        return <span className={`${base} bg-red-100 text-red-700`}>Inactivo</span>
      default:
        return <span className={`${base} bg-gray-200 text-gray-700`}>{status}</span>
    }
  }

  // 🔹 Acciones
  const renderActions = (off) => (
    <div className="flex gap-2 justify-center">
      <button
        onClick={() => handleEdit(off)}
        className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg transition-all"
        title="Editar"
      >
        <Edit2 size={18} />
      </button>
      <button
        onClick={() => handleDelete(off.id)}
        className="p-2 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg transition-all"
        title="Eliminar"
      >
        <Trash2 size={18} />
      </button>
    </div>
  )

  // 🔹 Manejar cambios
  const handleChange = (e) => {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
  }

  return (
    <div>
      {/* Encabezado institucional */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-blue-600/10 rounded-xl">
          <BookOpen size={32} className="text-blue-700" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-blue-900">Ofertas de Curso</h2>
          <p className="text-blue-700 text-sm mt-1">Configura las ofertas académicas disponibles</p>
        </div>
      </div>

      {/* Contenido */}
      <div className="space-y-6">
        {/* Botón para crear nuevo */}
        <div className="flex justify-end">
          <Button
            onClick={() => {
              setShowModal(true)
              setEditing(null)
              setForm({ courseId: '', semesterId: '', teacherId: '', expected_students: '' })
            }}
            className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus size={18} /> Nueva Oferta
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-500 animate-pulse">
            Cargando ofertas...
          </div>
        ) : offerings.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-xl shadow-sm text-gray-500">
            No hay ofertas registradas todavía.
          </div>
        ) : (
          <div className="bg-white shadow-md rounded-xl overflow-hidden">
            <Table
              headers={['Curso', 'Semestre', 'Docente', 'Estudiantes', 'Estado', 'Acciones']}
              data={offerings.map((o) => [
                o.course?.name || '-',
                o.semester?.name || '-',
                o.teacher?.name || '(Sin asignar)',
                o.expected_students || 0,
                renderStatus(o.status || 'active'),
                renderActions(o),
              ])}
            />
          </div>
        )}
      </div>

      {/* 🔹 Modal Crear/Editar */}
      <Modal
        open={showModal}
        title={editing ? 'Editar Oferta' : 'Nueva Oferta'}
        onClose={() => {
          setShowModal(false)
          setEditing(null)
        }}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Curso */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              Curso <span className="text-red-500">*</span>
              <span className="text-xs text-gray-500 font-normal">(Selecciona el curso)</span>
            </label>
            <select
              name="courseId"
              value={form.courseId}
              onChange={handleChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              required
            >
              <option value="">-- Selecciona un curso --</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Semestre */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              Semestre <span className="text-red-500">*</span>
              <span className="text-xs text-gray-500 font-normal">(Asigna a un período)</span>
            </label>
            <select
              name="semesterId"
              value={form.semesterId}
              onChange={handleChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              required
            >
              <option value="">-- Selecciona un semestre --</option>
              {semesters.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Docente */}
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
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* Estudiantes esperados */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              Estudiantes Esperados <span className="text-xs text-gray-500 font-normal">(Estimado)</span>
            </label>
            <input
              type="number"
              name="expected_students"
              value={form.expected_students}
              onChange={handleChange}
              min="0"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              placeholder="Ej: 25"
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
              {editing ? 'Actualizar Oferta' : 'Crear Oferta'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
