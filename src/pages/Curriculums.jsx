import React, { useEffect, useState } from 'react'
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
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">Mallas Curriculares</h3>
          <p className="text-sm text-gray-500">Define planes de estudio y asigna cursos</p>
        </div>
        <Button
          onClick={() => {
            setShowModal(true)
            setEditing(null)
            setForm({ name: '', code: '', program: '', year: new Date().getFullYear(), description: '', courseIds: [] })
          }}
          className="bg-blue-600 hover:bg-blue-700"
        >
          + Nueva Malla
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-8 animate-pulse">Cargando mallas...</div>
      ) : curriculums.length === 0 ? (
        <div className="bg-white p-8 rounded-xl shadow-sm text-center">
          <p className="text-gray-500">No hay mallas curriculares registradas</p>
        </div>
      ) : (
        <div className="bg-white shadow-md rounded-xl overflow-hidden">
          <Table
            headers={['Código', 'Nombre', 'Programa', 'Año', 'Cursos', 'Estudiantes', 'Acciones']}
            data={curriculums.map((c) => [
              c.code,
              c.name,
              c.program || '—',
              c.year || '—',
              c.courses?.length || 0,
              c.students?.length || 0,
              <div className="flex gap-2 justify-center">
                <button
                  onClick={() => handleEdit(c)}
                  className="text-blue-600 hover:text-blue-800 transition"
                  title="Editar"
                >
                  ✏️
                </button>
                <button
                  onClick={() => handleDelete(c.id)}
                  className="text-red-600 hover:text-red-800 transition"
                  title="Eliminar"
                >
                  🗑
                </button>
              </div>
            ])}
          />
        </div>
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
