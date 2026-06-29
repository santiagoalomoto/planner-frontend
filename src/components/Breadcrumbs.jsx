import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'

/**
 * 🎨 Breadcrumbs - Navegación contextual
 * Psicología: reduce carga cognitiva mostrando ubicación actual
 */
export default function Breadcrumbs() {
  const location = useLocation()
  const pathnames = location.pathname.split('/').filter((x) => x)

  // Mapeo de rutas a nombres amigables
  const nameMap = {
    dashboard: 'Inicio',
    catalogs: 'Catálogos',
    people: 'Personas',
    planning: 'Planificación',
    enrollments: 'Inscripciones',
    system: 'Control',
    users: 'Usuarios',
    courses: 'Cursos',
    curriculums: 'Mallas Curriculares',
    rooms: 'Aulas',
    timeslots: 'Horarios',
    teachers: 'Profesores',
    students: 'Estudiantes',
    semesters: 'Semestres',
    offerings: 'Ofertas',
    sections: 'Secciones',
    assignments: 'Asignaciones'
  }

  if (pathnames.length === 0 || pathnames[0] !== 'dashboard') {
    return null
  }

  return (
    <nav className="flex items-center space-x-2 text-sm mb-6 px-1">
      {/* Home */}
      <Link to="/dashboard" className="text-gray-500 hover:text-blue-600 transition-colors">
        <Home size={16} />
      </Link>

      {pathnames.slice(1).map((pathname, index) => {
        const to = `/dashboard/${pathnames.slice(1, index + 2).join('/')}`
        const isLast = index === pathnames.length - 2
        const name = nameMap[pathname] || pathname

        return (
          <React.Fragment key={to}>
            <ChevronRight size={14} className="text-gray-400" />
            {isLast ? (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="font-semibold text-blue-600"
              >
                {name}
              </motion.span>
            ) : (
              <Link
                to={to}
                className="text-gray-500 hover:text-blue-600 transition-colors"
              >
                {name}
              </Link>
            )}
          </React.Fragment>
        )
      })}
    </nav>
  )
}
