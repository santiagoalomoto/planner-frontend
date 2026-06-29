import React, { useEffect, useState } from 'react'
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
      <div className="bg-gradient-to-br from-teal-50 to-cyan-50 rounded-xl p-6 border border-teal-200">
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
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-teal-600 border-t-transparent"></div>
          <p className="text-gray-500 mt-4">Cargando mallas curriculares...</p>
        </div>
      ) : curriculums.length === 0 ? (
        <div className="text-center py-16 bg-gradient-to-br from-teal-50 to-cyan-50 rounded-xl border-2 border-dashed border-teal-200">
          <GraduationCap size={64} className="mx-auto text-teal-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No hay mallas curriculares registradas</h3>
          <p className="text-gray-500 text-sm">Comience creando su primera malla curricular</p>
        </div>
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
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Información Básica */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-blue-900">Información Básica</h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  Código <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  required
                  placeholder="IS-2024"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  Año <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: parseInt(e.target.value) })}
                  min="2000"
                  max="2100"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                Nombre <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                placeholder="Ingeniería de Sistemas 2024"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                Programa/Carrera <span className="text-xs text-gray-500 font-normal">(Opcional)</span>
              </label>
              <input
                type="text"
                value={form.program}
                onChange={(e) => setForm({ ...form, program: e.target.value })}
                placeholder="Ingeniería de Sistemas"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              />
            </div>
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              Descripción <span className="text-xs text-gray-500 font-normal">(Opcional)</span>
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              placeholder="Plan de estudios para..."
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors resize-none"
            />
          </div>

          {/* Cursos */}
          <div className="space-y-4 pt-4 border-t-2 border-gray-100">
            <h3 className="text-sm font-bold text-blue-900 flex items-center justify-between">
              <span>Cursos de la Malla</span>
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                {form.courseIds.length} seleccionado(s)
              </span>
            </h3>
            <div className="max-h-48 overflow-y-auto border-2 border-gray-300 rounded-lg p-3 space-y-2 bg-gray-50">
              {courses.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">No hay cursos disponibles. Crea cursos primero.</p>
              ) : (
                courses.map((course) => (
                  <label key={course.id} className="flex items-center gap-3 p-2 hover:bg-white rounded-lg cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={form.courseIds.includes(course.id)}
                      onChange={() => handleCourseToggle(course.id)}
                      className="w-5 h-5 rounded text-blue-600 focus:ring-2 focus:ring-blue-300 cursor-pointer"
                    />
                    <span className="text-sm font-medium text-gray-700">{course.code}</span>
                    <span className="text-sm text-gray-600">- {course.name}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div className="flex gap-4 pt-4 border-t-2 border-gray-100">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold transition-all border-2 border-gray-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-gradient-to-r from-slate-700 to-blue-800 hover:from-slate-800 hover:to-blue-900 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl"
            >
              {editing ? 'Actualizar' : 'Crear'} Malla
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
