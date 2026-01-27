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
      color: 'slate',
      bgColor: 'bg-slate-100',
      textColor: 'text-slate-700',
      hoverColor: 'hover:bg-slate-700'
    },
    {
      title: 'Personas',
      description: 'Profesores y Estudiantes',
      to: '/dashboard/people',
      icon: Users,
      color: 'blue',
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-700',
      hoverColor: 'hover:bg-blue-700'
    },
    {
      title: 'Planificación',
      description: 'Semestres, Ofertas, Secciones',
      to: '/dashboard/planning',
      icon: CalendarDays,
      color: 'indigo',
      bgColor: 'bg-indigo-100',
      textColor: 'text-indigo-700',
      hoverColor: 'hover:bg-indigo-700'
    },
    {
      title: 'Inscripciones',
      description: 'Matrículas y Asignaciones',
      to: '/dashboard/enrollments',
      icon: GraduationCap,
      color: 'teal',
      bgColor: 'bg-teal-100',
      textColor: 'text-teal-700',
      hoverColor: 'hover:bg-teal-700'
    }
  ]

  return (
    <div className="space-y-8">
      {/* Header profesional con toque de color */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden bg-gradient-to-br from-slate-700 via-blue-800 to-blue-900 rounded-xl p-8 text-white shadow-lg"
      >
        {/* Sutil patrón de fondo */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-400/20 to-cyan-400/20"></div>
        </div>
        
        <div className="relative">
          <div className="flex items-center gap-3 mb-3">
            <motion.div 
              className="p-2 bg-white/10 backdrop-blur-sm rounded-lg border border-white/20"
              whileHover={{ scale: 1.05, rotate: 5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <GraduationCap size={32} className="text-white" />
            </motion.div>
            <div>
              <h1 className="text-3xl font-bold">
                Sistema de Planificación Académica
              </h1>
            </div>
          </div>
          <p className="text-slate-200 text-base">
            Gestión integral de cursos, horarios y recursos institucionales
          </p>
        </div>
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
          color="slate"
        />
        <StatCard
          icon={BookOpen}
          label="Cursos"
          value={stats.courses}
          color="indigo"
        />
        <StatCard
          icon={Layers}
          label="Secciones"
          value={stats.sections}
          color="teal"
        />
        <StatCard
          icon={TrendingUp}
          label="Mallas"
          value={stats.curriculums}
          color="cyan"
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
              whileHover={{ y: -6, scale: 1.02 }}
              className="group"
            >
              <Link to={link.to}>
                <div className="card p-6 h-full bg-white border border-gray-200 hover:border-blue-400 hover:shadow-xl transition-all duration-300 relative overflow-hidden">
                  {/* Sutil gradiente de fondo en hover */}
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-50/0 to-cyan-50/0 group-hover:from-blue-50 group-hover:to-cyan-50 transition-all duration-300"></div>
                  
                  <div className="relative">
                    <div className={`inline-flex p-3 rounded-lg ${link.bgColor} mb-4 group-hover:${link.hoverColor} group-hover:scale-110 transition-all duration-300 shadow-sm group-hover:shadow-md`}>
                      <link.icon size={28} className={`${link.textColor} group-hover:text-white transition-colors`} />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-700 transition-colors">
                      {link.title}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      {link.description}
                    </p>
                  </div>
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
        className="relative overflow-hidden bg-gradient-to-br from-blue-50 to-cyan-50/50 rounded-lg p-6 border border-blue-200 shadow-sm"
      >
        <div className="flex items-start gap-4">
          <motion.div 
            className="p-3 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg shadow-md"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Clock className="text-white" size={24} />
          </motion.div>
          <div className="flex-1">
            <h3 className="font-bold text-gray-900 mb-3 text-lg">Flujo de Trabajo Recomendado</h3>
            <ol className="text-sm text-gray-700 space-y-2 list-decimal list-inside">
              <li className="pl-2"><strong>Catálogos:</strong> Registre cursos, mallas curriculares y aulas disponibles</li>
              <li className="pl-2"><strong>Personas:</strong> Ingrese los datos de profesores y estudiantes</li>
              <li className="pl-2"><strong>Planificación:</strong> Configure semestres académicos y cree ofertas de cursos</li>
              <li className="pl-2"><strong>Asignaciones:</strong> Asigne docentes, aulas y horarios a las secciones</li>
              <li className="pl-2"><strong>Inscripciones:</strong> Gestione la matrícula de estudiantes en los cursos</li>
            </ol>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
