import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../api/axios'
import { StatCard } from '../components/Card'
import LoadingSpinner from '../components/LoadingSpinner'
import {
  Users,
  BookOpen,
  GraduationCap,
  Layers,
  CalendarDays,
  Clock,
  TrendingUp,
  AlertCircle
} from 'lucide-react'

export default function Dashboard() {
  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    courses: 0,
    sections: 0,
    curriculums: 0
  })

  const [loading, setLoading] = useState(true)

  // 🔹 Cargar métricas desde el backend
  const fetchStats = async () => {
    try {
      const [studentsRes, teachersRes, coursesRes, sectionsRes, curriculumsRes] = await Promise.all([
        api.get('/students'),
        api.get('/teachers'),
        api.get('/courses'),
        api.get('/sections'),
        api.get('/curriculums')
      ])

      setStats({
        students: studentsRes.data.length || 0,
        teachers: teachersRes.data.length || 0,
        courses: coursesRes.data.length || 0,
        sections: sectionsRes.data.length || 0,
        curriculums: curriculumsRes.data.length || 0
      })
    } catch (error) {
      console.error('❌ Error cargando métricas:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  if (loading) {
    return <LoadingSpinner size="xl" fullScreen />
  }

  const quickLinks = [
    {
      title: 'Catálogos',
      description: 'Cursos, Mallas, Aulas',
      to: '/dashboard/catalogs',
      icon: BookOpen,
      color: 'blue',
      gradient: 'from-blue-500 to-cyan-500'
    },
    {
      title: 'Personas',
      description: 'Profesores y Estudiantes',
      to: '/dashboard/people',
      icon: Users,
      color: 'purple',
      gradient: 'from-purple-500 to-pink-500'
    },
    {
      title: 'Planificación',
      description: 'Semestres, Ofertas, Secciones',
      to: '/dashboard/planning',
      icon: CalendarDays,
      color: 'green',
      gradient: 'from-green-500 to-emerald-500'
    },
    {
      title: 'Inscripciones',
      description: 'Matrículas y Asignaciones',
      to: '/dashboard/enrollments',
      icon: GraduationCap,
      color: 'orange',
      gradient: 'from-orange-500 to-amber-500'
    }
  ]

  return (
    <div className="space-y-8">
      {/* Header con gradiente */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-2xl p-8 text-white shadow-2xl"
      >
        <h1 className="text-4xl font-bold mb-2">
          Bienvenido al Sistema de Planificación Académica
        </h1>
        <p className="text-blue-100 text-lg">
          Gestiona cursos, horarios y recursos de manera eficiente
        </p>
      </motion.div>

      {/* Estadísticas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <StatCard
          icon={GraduationCap}
          label="Estudiantes"
          value={stats.students}
          color="blue"
        />
        <StatCard
          icon={Users}
          label="Profesores"
          value={stats.teachers}
          color="purple"
        />
        <StatCard
          icon={BookOpen}
          label="Cursos"
          value={stats.courses}
          color="green"
        />
        <StatCard
          icon={Layers}
          label="Secciones"
          value={stats.sections}
          color="orange"
        />
        <StatCard
          icon={TrendingUp}
          label="Mallas"
          value={stats.curriculums}
          color="red"
        />
      </div>

      {/* Accesos rápidos */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Accesos Rápidos</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickLinks.map((link, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05, y: -5 }}
              className="group"
            >
              <Link to={link.to}>
                <div className="card p-6 h-full bg-gradient-to-br from-white to-gray-50 hover:shadow-2xl transition-all duration-300">
                  <div className={`inline-flex p-4 rounded-xl bg-gradient-to-br ${link.gradient} shadow-lg mb-4 group-hover:scale-110 transition-transform`}>
                    <link.icon size={32} className="text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {link.title}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {link.description}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Tips y consejos */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 border border-blue-200"
      >
        <div className="flex items-start gap-4">
          <div className="p-3 bg-blue-100 rounded-lg">
            <AlertCircle className="text-blue-600" size={24} />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-gray-900 mb-2">💡 Flujo de trabajo recomendado</h3>
            <ol className="text-sm text-gray-700 space-y-1 list-decimal list-inside">
              <li><strong>Catálogos:</strong> Crea cursos y mallas curriculares</li>
              <li><strong>Personas:</strong> Registra profesores y estudiantes</li>
              <li><strong>Planificación:</strong> Configura semestres y crea ofertas de curso</li>
              <li><strong>Asignaciones:</strong> Asigna profesores, aulas y horarios a las secciones</li>
              <li><strong>Inscripciones:</strong> Matricula estudiantes en los cursos</li>
            </ol>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
