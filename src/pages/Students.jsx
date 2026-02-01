import React, { useEffect, useState } from 'react'
import api from '../api/axios'
import Button from '../components/Button'
import Table from '../components/Table'
import Modal from '../components/Modal'
import SectionTitle from '../components/SectionTitle'
import { UserPlus, GraduationCap, Edit2, Trash2 } from 'lucide-react'

export default function Students() {
  const [students, setStudents] = useState([])
  const [courses, setCourses] = useState([])
  const [semesters, setSemesters] = useState([])
  const [curriculums, setCurriculums] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  const [editingStudent, setEditingStudent] = useState(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [courseId, setCourseId] = useState('')
  const [semesterId, setSemesterId] = useState('')
  const [curriculumId, setCurriculumId] = useState('')

  // 🔹 Obtener cursos, semestres y mallas
  const fetchRelations = async () => {
    try {
      const [resCourses, resSemesters, resCurriculums] = await Promise.all([
        api.get('/courses'),
        api.get('/semesters'),
        api.get('/curriculums'),
      ])
      setCourses(resCourses.data)
      setSemesters(resSemesters.data)
      setCurriculums(resCurriculums.data)
    } catch (err) {
      console.error('Error al obtener datos:', err)
      alert('❌ No se pudieron cargar los datos necesarios.')
    }
  }

  // 🔹 Obtener estudiantes
  const fetchStudents = async () => {
    setLoading(true)
    try {
      const res = await api.get('/students')
      const mapped = res.data.map((s) => ({
        ...s,
        courseName: s.course?.name || '—',
        semesterName: s.semester?.name || '—',
        curriculumName: s.curriculum?.name || '—',
      }))
      setStudents(mapped)
    } catch (err) {
      console.error('Error al obtener estudiantes:', err)
      alert('❌ No se pudieron cargar los estudiantes.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRelations().then(fetchStudents)
  }, [])

  // 🔹 Validar formulario
  const validateForm = () => {
    if (!name.trim()) {
      alert('⚠️ El nombre del estudiante es obligatorio.')
      return false
    }
    if (!courseId) {
      alert('⚠️ Debes seleccionar un curso.')
      return false
    }
    if (!semesterId) {
      alert('⚠️ Debes seleccionar un semestre.')
      return false
    }
    if (email && !/\S+@\S+\.\S+/.test(email)) {
      alert('⚠️ El correo electrónico no es válido.')
      return false
    }
    return true
  }

  // 🔹 Abrir modal para crear
  const openCreateModal = () => {
    setEditingStudent(null)
    setName('')
    setEmail('')
    setCourseId('')
    setSemesterId('')
    setCurriculumId('')
    setShowModal(true)
  }

  // 🔹 Abrir modal para editar
  const openEditModal = (student) => {
    setEditingStudent(student)
    setName(student.name)
    setEmail(student.email || '')
    setCourseId(student.courseId || '')
    setSemesterId(student.semesterId || '')
    setCurriculumId(student.curriculum_id || '')
    setShowModal(true)
  }

  // 🔹 Crear o actualizar estudiante
  const saveStudent = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    try {
      const payload = {
        name: name.trim(),
        courseId,
        semesterId,
        ...(email && { email: email.trim() }),
        ...(curriculumId && { curriculum_id: parseInt(curriculumId) }),
      }

      if (editingStudent) {
        const res = await api.patch(`/students/${editingStudent.id}`, payload)
        const updated = {
          ...res.data,
          courseName: res.data.course?.name || '—',
          semesterName: res.data.semester?.name || '—',
          curriculumName: res.data.curriculum?.name || '—',
        }
        setStudents((prev) =>
          prev.map((s) => (s.id === updated.id ? updated : s))
        )
        alert('✏️ Estudiante actualizado correctamente.')
      } else {
        const res = await api.post('/students', payload)
        const newStudent = {
          ...res.data,
          courseName: res.data.course?.name || '—',
          semesterName: res.data.semester?.name || '—',
          curriculumName: res.data.curriculum?.name || '—',
        }
        setStudents((prev) => [...prev, newStudent])
        alert('✅ Estudiante creado exitosamente.')
      }

      setShowModal(false)
      setEditingStudent(null)
      setName('')
      setEmail('')
      setCourseId('')
      setSemesterId('')
      setCurriculumId('')
    } catch (err) {
      console.error('Error al guardar estudiante:', err)
      const msg = err.response?.data?.message || err.message || 'Error desconocido'
      alert(`❌ No se pudo guardar el estudiante. ${msg}`)
    }
  }

  // 🔹 Eliminar estudiante
  const deleteStudent = async (id) => {
    if (!window.confirm('🗑️ ¿Seguro que deseas eliminar este estudiante?')) return
    try {
      await api.delete(`/students/${id}`)
      setStudents((prev) => prev.filter((s) => s.id !== id))
      alert('🗑️ Estudiante eliminado correctamente.')
    } catch (err) {
      console.error('Error al eliminar estudiante:', err)
      alert('❌ No se pudo eliminar el estudiante.')
    }
  }

  // 🔹 Renderizar acciones
  const renderActions = (student) => (
    <div className="flex gap-2 justify-center">
      <button
        onClick={() => openEditModal(student)}
        className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg transition-all"
        title="Editar estudiante"
      >
        <Edit2 size={18} />
      </button>
      <button
        onClick={() => deleteStudent(student.id)}
        className="p-2 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg transition-all"
        title="Eliminar estudiante"
      >
        <Trash2 size={18} />
      </button>
    </div>
  )

  return (
    <div className="p-6 animate-fadeIn">
      {/* 🔹 Encabezado mejorado */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-600/10 rounded-xl">
            <GraduationCap size={32} className="text-blue-700" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-blue-900 flex items-center gap-2">
              Gestión de Estudiantes
            </h1>
            <p className="text-blue-700 text-sm mt-1">Administra los estudiantes de la institución</p>
          </div>
        </div>
        <Button onClick={openCreateModal} className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2 shadow-lg">
          <UserPlus size={18} />
          Nuevo Estudiante
        </Button>
      </div>

      {/* 🔹 Tabla */}
      {loading ? (
        <div className="text-center py-8 text-gray-500 animate-pulse">
          Cargando estudiantes...
        </div>
      ) : students.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-xl shadow-sm text-gray-500">
          No hay estudiantes registrados todavía.
        </div>
      ) : (
        <div className="bg-white shadow-md rounded-xl overflow-hidden">
          <Table
            headers={['Nombre', 'Correo', 'Malla Curricular', 'Curso', 'Semestre', 'Acciones']}
            data={students.map((s) => [
              s.name,
              s.email || '—',
              s.curriculumName,
              s.courseName,
              s.semesterName,
              renderActions(s),
            ])}
          />
        </div>
      )}

      {/* Modal Crear/Editar */}
      <Modal
        open={showModal}
        title={editingStudent ? 'Editar Estudiante' : 'Nuevo Estudiante'}
        onClose={() => setShowModal(false)}
      >
        <form onSubmit={saveStudent} className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-blue-900">Información Personal</h3>
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                Nombre completo
                <span className="text-red-500">*</span>
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors hover:border-blue-400"
                placeholder="Ej: Juan Pérez"
                required
              />
              <span className="text-xs text-gray-500 font-normal">Nombre completo del estudiante</span>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                Correo electrónico
                <span className="text-gray-400 text-xs">(opcional)</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors hover:border-blue-400"
                placeholder="Ej: juan@email.com"
              />
              <span className="text-xs text-gray-500 font-normal">Dirección de correo del estudiante</span>
            </div>
          </div>

          <div className="space-y-4 border-t-2 border-gray-100 pt-4">
            <h3 className="text-sm font-bold text-blue-900">Asignación Académica</h3>
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                Malla Curricular
                <span className="text-gray-400 text-xs">(opcional)</span>
              </label>
              <select
                value={curriculumId}
                onChange={(e) => setCurriculumId(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors hover:border-blue-400"
              >
                <option value="">Sin malla asignada</option>
                {curriculums.map((curr) => (
                  <option key={curr.id} value={curr.id}>
                    {curr.code} - {curr.name}
                  </option>
                ))}
              </select>
              <span className="text-xs text-gray-500 font-normal">Plan de estudios que seguirá el estudiante</span>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                Curso
                <span className="text-red-500">*</span>
              </label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors hover:border-blue-400"
                required
              >
                <option value="">Seleccionar curso</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <span className="text-xs text-gray-500 font-normal">Carrera o programa académico</span>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                Semestre
                <span className="text-red-500">*</span>
              </label>
              <select
                value={semesterId}
                onChange={(e) => setSemesterId(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors hover:border-blue-400"
                required
              >
                <option value="">Seleccionar semestre</option>
                {semesters.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.year})
                  </option>
                ))}
              </select>
              <span className="text-xs text-gray-500 font-normal">Período académico actual</span>
            </div>
          </div>

          <div className="flex gap-4 pt-4 border-t-2 border-gray-100">
            <button
              type="button"
              onClick={() => {
                setShowModal(false)
                setEditingStudent(null)
              }}
              className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 border-2 border-gray-200 rounded-lg font-semibold transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`flex-1 px-6 py-3 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl ${
                editingStudent
                  ? 'bg-gradient-to-r from-amber-600 to-orange-700 hover:from-amber-700 hover:to-orange-800'
                  : 'bg-gradient-to-r from-slate-700 to-blue-800 hover:from-slate-800 hover:to-blue-900'
              }`}
            >
              {editingStudent ? 'Actualizar Estudiante' : 'Crear Estudiante'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
