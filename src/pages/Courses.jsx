import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, Plus, Edit2, Trash2, Search, FileSpreadsheet } from 'lucide-react'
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
  const [searchTerm, setSearchTerm] = useState('')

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
    <div className="flex gap-2 justify-center">
      <button
        onClick={() => handleEdit(course)}
        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
        title="Editar curso"
      >
        <Edit2 size={16} />
      </button>
      <button
        onClick={() => handleDelete(course)}
        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
        title="Eliminar curso"
      >
        <Trash2 size={16} />
      </button>
    </div>
  )

  // Filtrar cursos según búsqueda
  const filteredCourses = courses.filter(course => 
    course.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.career?.toLowerCase().includes(searchTerm.toLowerCase())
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

      {/* 🔹 Barra de búsqueda y acciones */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar por nombre, código o carrera..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-all border border-green-200">
          <FileSpreadsheet size={18} />
          <span className="text-sm font-medium">Exportar Excel</span>
        </button>
      </div>

      {searchTerm && (
        <p className="text-sm text-gray-600">
          Mostrando <span className="font-semibold text-blue-700">{filteredCourses.length}</span> de {courses.length} resultados
        </p>
      )}

      {/* 📋 Tabla de cursos */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
          <p className="text-gray-500 mt-4">Cargando cursos...</p>
        </div>
      ) : filteredCourses.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border-2 border-dashed border-blue-200"
        >
          <BookOpen size={64} className="mx-auto text-blue-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            {searchTerm ? 'No se encontraron resultados' : 'No hay cursos registrados'}
          </h3>
          <p className="text-gray-500 text-sm">
            {searchTerm ? 'Intente con otros términos de búsqueda' : 'Comience creando su primer curso'}
          </p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white shadow-md rounded-xl overflow-hidden border border-gray-200"
        >
          <Table
            headers={[
              'Código',
              'Nombre',
              'Carrera',
              'Créditos',
              'Sección Pref.',
              'Tipo de Aula',
              'Acciones',
            ]}
            data={filteredCourses.map((c) => [
              c.code || '—',
              c.name,
              c.career || '—',
              c.credit_hours || '—',
              c.preferred_section_size || '—',
              c.requires_room_type || '—',
              renderActions(c),
            ])}
          />
        </motion.div>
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
        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { name: 'code', label: 'Código', placeholder: 'Ej: MAT101' },
            { name: 'name', label: 'Nombre', placeholder: 'Ej: Matemática General', required: true },
            { name: 'career', label: 'Carrera', placeholder: 'Ej: Ingeniería de Software' },
          ].map((f) => (
            <div key={f.name}>
              <label className="block text-sm font-medium mb-1 text-gray-600">{f.label}</label>
              <input
                name={f.name}
                value={form[f.name]}
                onChange={handleChange}
                placeholder={f.placeholder}
                required={f.required}
                className="w-full border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-100 p-2 rounded-md"
              />
            </div>
          ))}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-600">Horas crédito</label>
              <input
                type="number"
                name="credit_hours"
                value={form.credit_hours}
                onChange={handleChange}
                min="1"
                max="10"
                className="w-full border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-100 p-2 rounded-md"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-gray-600">
                Tamaño preferido
              </label>
              <input
                type="number"
                name="preferred_section_size"
                value={form.preferred_section_size}
                onChange={handleChange}
                min="5"
                max="100"
                className="w-full border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-100 p-2 rounded-md"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-gray-600">
              Tipo de aula requerida
            </label>
            <input
              name="requires_room_type"
              value={form.requires_room_type}
              onChange={handleChange}
              placeholder="Ej: Laboratorio, Aula estándar"
              className="w-full border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-100 p-2 rounded-md"
            />
          </div>

          <Button
            type="submit"
            disabled={saving}
            className={`w-full bg-blue-600 hover:bg-blue-700 transition ${
              saving ? 'opacity-70 cursor-wait' : ''
            }`}
          >
            {saving ? 'Guardando...' : editing ? 'Actualizar' : 'Guardar'}
          </Button>
        </form>
      </Modal>
    </div>
  )
}
