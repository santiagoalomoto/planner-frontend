import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { GraduationCap, Plus, Edit2, Trash2 } from 'lucide-react'
import api from '../api/axios'
import Button from '../components/Button'
import Table from '../components/Table'
import Modal from '../components/Modal'
import SectionTitle from '../components/SectionTitle'

export default function Curriculums() {
  const [curriculums, setCurriculums] = useState([])
  const [courses, setCourses] = useState([])
  const [form, setForm] = useState({
    name: '',
    code: '',
    program: '',
    year: new Date().getFullYear(),
    description: '',
    courseIds: [],
  })
  const [editing, setEditing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    try {
      const [currRes, coursesRes] = await Promise.all([
        api.get('/curriculums'),
        api.get('/courses'),
      ])
      setCurriculums(currRes.data)
      setCourses(coursesRes.data)
    } catch (err) {
      console.error('Error al cargar mallas:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editing) {
        await api.patch(`/curriculums/${editing.id}`, form)
        alert('✏️ Malla actualizada correctamente')
      } else {
        await api.post('/curriculums', form)
        alert('✅ Malla creada exitosamente')
      }
      setForm({ name: '', code: '', program: '', year: new Date().getFullYear(), description: '', courseIds: [] })
      setEditing(null)
      setShowModal(false)
      fetchData()
    } catch (err) {
      console.error('Error al guardar:', err)
      alert('❌ Error al guardar la malla')
    }
  }

  const handleEdit = (curriculum) => {
    setEditing(curriculum)
    setForm({
      name: curriculum.name,
      code: curriculum.code,
      program: curriculum.program || '',
      year: curriculum.year || new Date().getFullYear(),
      description: curriculum.description || '',
      courseIds: curriculum.courses?.map((c) => c.id) || [],
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('🗑️ ¿Eliminar esta malla curricular?')) return
    try {
      await api.delete(`/curriculums/${id}`)
      alert('🗑️ Malla eliminada correctamente')
      fetchData()
    } catch (err) {
      console.error('Error al eliminar:', err)
      alert('❌ No se pudo eliminar la malla')
    }
  }

  const handleCourseToggle = (courseId) => {
    setForm((prev) => ({
      ...prev,
      courseIds: prev.courseIds.includes(courseId)
        ? prev.courseIds.filter((id) => id !== courseId)
        : [...prev.courseIds, courseId],
    }))
  }

  return (
    <div className="space-y-6">
      {/* 🔹 Header con estadísticas */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-teal-50 to-cyan-50 rounded-xl p-6 border border-teal-200"
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-teal-600 to-teal-700 rounded-lg shadow-md">
              <GraduationCap size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Mallas Curriculares</h2>
              <p className="text-sm text-gray-600 mt-1">
                Define planes de estudio y asigna cursos | Total: <span className="font-semibold text-teal-700">{curriculums.length}</span> mallas
              </p>
            </div>
          </div>
          <Button
            onClick={() => {
              setShowModal(true)
              setEditing(null)
              setForm({ name: '', code: '', program: '', year: new Date().getFullYear(), description: '', courseIds: [] })
            }}
            variant="primary"
            icon={Plus}
          >
            Nueva Malla
          </Button>
        </div>
      </motion.div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-teal-600 border-t-transparent"></div>
          <p className="text-gray-500 mt-4">Cargando mallas curriculares...</p>
        </div>
      ) : curriculums.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16 bg-gradient-to-br from-teal-50 to-cyan-50 rounded-xl border-2 border-dashed border-teal-200"
        >
          <GraduationCap size={64} className="mx-auto text-teal-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No hay mallas curriculares registradas</h3>
          <p className="text-gray-500 text-sm">Comience creando su primera malla curricular</p>
        </motion.div>
      ) : (
        <Table
          title="Mallas_Curriculares"
          headers={['Código', 'Nombre', 'Programa', 'Año', 'Cursos', 'Estudiantes', 'Acciones']}
          data={curriculums.map((c) => [
            c.code,
            c.name,
            c.program || '—',
            c.year || '—',
            c.courses?.length || 0,
            c.students?.length || 0,
            <div className="flex gap-2" key={c.id}>
              <button
                onClick={() => handleEdit(c)}
                className="group relative p-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
                title="Editar malla"
              >
                <Edit2 size={16} />
                <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                  Editar
                </span>
              </button>
              <button
                onClick={() => handleDelete(c.id)}
                className="group relative p-2 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
                title="Eliminar malla"
              >
                <Trash2 size={16} />
                <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                  Eliminar
                </span>
              </button>
            </div>
          ])}
        />
      )}

      {/* Modal Crear/Editar */}
      <Modal
        open={showModal}
        title={editing ? 'Editar Malla Curricular' : 'Nueva Malla Curricular'}
        onClose={() => setShowModal(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Código</label>
              <input
                type="text"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                required
                placeholder="IS-2024"
                className="w-full border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-100 p-2 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Año</label>
              <input
                type="number"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: parseInt(e.target.value) })}
                min="2000"
                max="2100"
                className="w-full border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-100 p-2 rounded-md"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Nombre</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              placeholder="Ingeniería de Sistemas 2024"
              className="w-full border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-100 p-2 rounded-md"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Programa/Carrera</label>
            <input
              type="text"
              value={form.program}
              onChange={(e) => setForm({ ...form, program: e.target.value })}
              placeholder="Ingeniería de Sistemas"
              className="w-full border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-100 p-2 rounded-md"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Descripción</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              placeholder="Plan de estudios para..."
              className="w-full border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-100 p-2 rounded-md"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Cursos de la Malla</label>
            <div className="max-h-48 overflow-y-auto border rounded-md p-2 space-y-1">
              {courses.length === 0 ? (
                <p className="text-sm text-gray-500 p-2">No hay cursos disponibles. Crea cursos primero.</p>
              ) : (
                courses.map((course) => (
                  <label key={course.id} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.courseIds.includes(course.id)}
                      onChange={() => handleCourseToggle(course.id)}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm">{course.code} - {course.name}</span>
                  </label>
                ))
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {form.courseIds.length} curso(s) seleccionado(s)
            </p>
          </div>

          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
            {editing ? 'Actualizar' : 'Crear'} Malla
          </Button>
        </form>
      </Modal>
    </div>
  )
}
