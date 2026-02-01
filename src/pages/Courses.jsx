import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, Plus, Edit2, Trash2 } from 'lucide-react'
import api from '../api/axios'
import Button from '../components/Button'
import Table from '../components/Table'
import Modal from '../components/Modal'
import SectionTitle from '../components/SectionTitle'
import { toast, ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

export default function Courses() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)

  const [form, setForm] = useState({
    code: '',
    name: '',
    career: '',
    credit_hours: 3,
    requires_room_type: '',
    preferred_section_size: 30,
  })

  // 🔹 Cargar cursos
  const fetchCourses = async () => {
    setLoading(true)
    try {
      const res = await api.get('/courses')
      setCourses(res.data || [])
    } catch (err) {
      toast.error('❌ Error al cargar los cursos.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCourses()
  }, [])

  // 🔹 Validar formulario
  const validateForm = () => {
    if (!form.name.trim()) {
      toast.warning('⚠️ El nombre del curso es obligatorio.')
      return false
    }
    if (isNaN(form.credit_hours) || form.credit_hours <= 0) {
      toast.warning('⚠️ Las horas crédito deben ser mayores a 0.')
      return false
    }
    if (isNaN(form.preferred_section_size) || form.preferred_section_size < 5) {
      toast.warning('⚠️ El tamaño de sección debe ser al menos 5.')
      return false
    }
    return true
  }

  // 🔹 Guardar o actualizar
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    setSaving(true)
    const payload = {
      code: form.code || form.name.trim().toUpperCase().slice(0, 6),
      name: form.name.trim(),
      career: form.career.trim() || 'General',
      credit_hours: Number(form.credit_hours),
      requires_room_type: form.requires_room_type.trim() || 'Aula estándar',
      preferred_section_size: Number(form.preferred_section_size),
    }

    try {
      if (editing) {
        await api.patch(`/courses/${editing.id}`, payload)
        toast.success('✏️ Curso actualizado correctamente.')
      } else {
        await api.post('/courses', payload)
        toast.success('✅ Curso creado exitosamente.')
      }
      setShowModal(false)
      setEditing(null)
      resetForm()
      fetchCourses()
    } catch (err) {
      toast.error(`❌ No se pudo guardar el curso: ${err.response?.data?.message || err.message}`)
    } finally {
      setSaving(false)
    }
  }

  const resetForm = () =>
    setForm({
      code: '',
      name: '',
      career: '',
      credit_hours: 3,
      requires_room_type: '',
      preferred_section_size: 30,
    })

  // 🔹 Editar curso
  const handleEdit = (course) => {
    setEditing(course)
    setForm({
      code: course.code || '',
      name: course.name || '',
      career: course.career || '',
      credit_hours: course.credit_hours || 3,
      requires_room_type: course.requires_room_type || '',
      preferred_section_size: course.preferred_section_size || 30,
    })
    setShowModal(true)
  }

  // 🔹 Eliminar curso
  const handleDelete = async (course) => {
    if (!window.confirm('🗑️ ¿Seguro que deseas eliminar este curso?')) return
    try {
      await api.delete(`/courses/${course.id}`)
      toast.info('🗑️ Curso eliminado correctamente.')
      fetchCourses()
    } catch (err) {
      toast.error('❌ Error al eliminar el curso.')
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
  }

  const renderActions = (course) => (
    <div className="flex gap-2">
      <button
        onClick={() => handleEdit(course)}
        className="group relative p-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
        title="Editar curso"
      >
        <Edit2 size={16} />
        <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          Editar
        </span>
      </button>
      <button
        onClick={() => handleDelete(course)}
        className="group relative p-2 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
        title="Eliminar curso"
      >
        <Trash2 size={16} />
        <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          Eliminar
        </span>
      </button>
    </div>
  )

  return (
    <div className="space-y-6">
      <ToastContainer position="top-right" autoClose={2500} />

      {/* 🔹 Header con estadísticas */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-200"
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg shadow-md">
              <BookOpen size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Gestión de Cursos</h2>
              <p className="text-sm text-gray-600 mt-1">
                Total: <span className="font-semibold text-blue-700">{courses.length}</span> cursos registrados
              </p>
            </div>
          </div>
          <Button
            onClick={() => {
              setShowModal(true)
              setEditing(null)
              resetForm()
            }}
            variant="primary"
            icon={Plus}
          >
            Nuevo Curso
          </Button>
        </div>
      </motion.div>

      {/* 📋 Tabla de cursos */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
          <p className="text-gray-500 mt-4">Cargando cursos...</p>
        </div>
      ) : courses.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border-2 border-dashed border-blue-200"
        >
          <BookOpen size={64} className="mx-auto text-blue-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No hay cursos registrados</h3>
          <p className="text-gray-500 text-sm">Comience creando su primer curso</p>
        </motion.div>
      ) : (
        <Table
          title="Cursos"
          headers={[
            'Código',
            'Nombre',
            'Carrera',
            'Créditos',
            'Sección Pref.',
            'Tipo de Aula',
            'Acciones',
          ]}
          data={courses.map((c) => [
            c.code || '—',
            c.name,
            c.career || '—',
            c.credit_hours || '—',
            c.preferred_section_size || '—',
            c.requires_room_type || '—',
            renderActions(c),
          ])}
        />
      )}

      {/* 🪟 Modal Crear/Editar */}
      <Modal
        open={showModal}
        title={editing ? 'Editar Curso' : 'Nuevo Curso'}
        onClose={() => {
          setShowModal(false)
          setEditing(null)
        }}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Información básica */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              Nombre <span className="text-red-500">*</span>
              <span className="text-xs text-gray-500 font-normal">(Ej: Matemática General)</span>
            </label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Ej: Matemática General"
              required
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                Código <span className="text-xs text-gray-500 font-normal">(Auto)</span>
              </label>
              <input
                name="code"
                value={form.code}
                onChange={handleChange}
                placeholder="Se genera automáticamente"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                Carrera <span className="text-xs text-gray-500 font-normal">(Opcional)</span>
              </label>
              <input
                name="career"
                value={form.career}
                onChange={handleChange}
                placeholder="Ej: Ingeniería de Software"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              />
            </div>
          </div>

          {/* Configuración académica */}
          <div className="space-y-4 pt-4 border-t-2 border-gray-100">
            <h3 className="text-sm font-bold text-blue-900">Configuración Académica</h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  Horas Crédito <span className="text-xs text-gray-500 font-normal">(1-10)</span>
                </label>
                <input
                  type="number"
                  name="credit_hours"
                  value={form.credit_hours}
                  onChange={handleChange}
                  min="1"
                  max="10"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  Tamaño de Sección <span className="text-xs text-gray-500 font-normal">(Min: 5)</span>
                </label>
                <input
                  type="number"
                  name="preferred_section_size"
                  value={form.preferred_section_size}
                  onChange={handleChange}
                  min="5"
                  max="100"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              Tipo de Aula <span className="text-xs text-gray-500 font-normal">(Opcional)</span>
            </label>
            <input
              name="requires_room_type"
              value={form.requires_room_type}
              onChange={handleChange}
              placeholder="Ej: Laboratorio, Aula estándar"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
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
              disabled={saving}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-slate-700 to-blue-800 hover:from-slate-800 hover:to-blue-900 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {saving ? 'Guardando...' : editing ? 'Actualizar Curso' : 'Crear Curso'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
