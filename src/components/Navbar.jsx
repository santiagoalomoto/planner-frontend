import React, { useContext, useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { 
  LogOut, 
  Menu, 
  X, 
  Home,
  BookOpen,
  Users,
  CalendarDays,
  FileText,
  Settings,
  User,
  GraduationCap
} from 'lucide-react'
import { AuthContext } from '../context/AuthContext'
import { motion, AnimatePresence } from 'framer-motion'

export default function Navbar() {
  const { logout } = useContext(AuthContext)
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(min-width: 1024px)').matches
  })

  useEffect(() => {
    if (typeof window === 'undefined') return

    const mediaQuery = window.matchMedia('(min-width: 1024px)')
    const handleChange = (event) => {
      setIsDesktop(event.matches)
      if (event.matches) {
        setOpen(false)
      }
    }

    // sync on mount in case viewport changed between renders
    handleChange(mediaQuery)
    mediaQuery.addEventListener('change', handleChange)

    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  const linkClass = ({ isActive }) =>
    `group relative flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 ${
      isActive
        ? 'bg-blue-700 text-white shadow-md'
        : 'text-gray-700 hover:bg-blue-50 hover:text-blue-800 hover:translate-x-1'
    }`

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navLinks = [
    { 
      title: 'Inicio', 
      to: '/dashboard',
      icon: Home,
      description: 'Panel principal'
    },
    { section: 'Configuración Base', color: 'text-slate-600' },
    { 
      title: 'Catálogos', 
      to: '/dashboard/catalogs',
      icon: BookOpen,
      description: 'Cursos, Mallas, Aulas'
    },
    { 
      title: 'Personas', 
      to: '/dashboard/people',
      icon: Users,
      description: 'Profesores y Estudiantes'
    },
    { section: 'Gestión Académica', color: 'text-slate-600' },
    { 
      title: 'Planificación', 
      to: '/dashboard/planning',
      icon: CalendarDays,
      description: 'Semestres y Ofertas'
    },
    { 
      title: 'Inscripciones', 
      to: '/dashboard/enrollments',
      icon: FileText,
      description: 'Matrículas'
    },
    { section: 'Administración', color: 'text-slate-600' },
    { 
      title: 'Control', 
      to: '/dashboard/system',
      icon: Settings,
      description: 'Reportes y Auditoría'
    },
    { 
      title: 'Usuarios', 
      to: '/dashboard/users',
      icon: User,
      description: 'Gestión de accesos'
    },
  ]

  return (
    <>
      {/* 🔹 Botón hamburguesa (solo móvil) */}
      <div className="lg:hidden fixed top-0 left-0 w-full bg-white shadow-sm z-40 flex justify-between items-center px-4 py-3 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <GraduationCap size={24} className="text-blue-800" />
          <h2 className="text-base font-semibold text-gray-800">
            Sistema Académico
          </h2>
        </div>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => setOpen(!open)}
          className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-all"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </motion.button>
      </div>

      {/* 🔹 Sidebar (desktop + móvil animado) */}
      <AnimatePresence>
        {(open || isDesktop) && (
          <motion.aside
            key="sidebar"
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={`fixed lg:static z-50 top-0 left-0 bg-white/95 backdrop-blur-xl w-72 min-h-screen shadow-2xl flex flex-col justify-between border-r border-gray-200 ${
              open ? 'block' : 'hidden lg:flex'
            }`}
          >
            <div className="flex-1 flex flex-col">
              {/* Header con diseño profesional */}
              <div className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-slate-700 via-blue-800 to-blue-900"></div>
                
                <div className="relative px-6 py-6 border-b border-slate-600/30">
                  <motion.div 
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="p-2.5 bg-white/10 backdrop-blur-sm rounded-lg border border-white/20">
                      <GraduationCap size={28} className="text-white" />
                    </div>
                    <div className="flex-1">
                      <h2 className="text-xl font-bold text-white leading-tight">
                        Sistema de Planificación
                      </h2>
                      <p className="text-xs text-slate-300 mt-0.5">Gestión Académica</p>
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Navegación mejorada */}
              <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto custom-scrollbar">
                {navLinks.map((link, i) =>
                  link.section ? (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center gap-2 text-xs font-bold mt-6 mb-3 px-2"
                    >
                      <div className={`h-px flex-1 bg-gradient-to-r from-gray-300 via-gray-200 to-transparent`}></div>
                      <span className={`${link.color} uppercase tracking-wider`}>{link.section}</span>
                      <div className={`h-px flex-1 bg-gradient-to-l from-gray-300 via-gray-200 to-transparent`}></div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <NavLink to={link.to} className={linkClass} onClick={() => setOpen(false)}>
                        {({ isActive }) => (
                          <>
                            <motion.div 
                              className={`p-2 rounded-md transition-all duration-200 ${
                                isActive 
                                  ? 'bg-blue-600/10' 
                                  : 'bg-slate-100 group-hover:bg-gradient-to-br group-hover:from-blue-50 group-hover:to-cyan-50'
                              }`}
                              whileHover={{ scale: 1.1 }}
                              transition={{ type: "spring", stiffness: 300 }}
                            >
                              <link.icon size={18} className={isActive ? 'text-white' : 'text-slate-600 group-hover:text-blue-700'} />
                            </motion.div>
                            <div className="flex-1">
                              <div className="font-medium">{link.title}</div>
                              {link.description && (
                                <div className={`text-xs mt-0.5 ${
                                  isActive ? 'text-blue-100' : 'text-gray-500 group-hover:text-blue-600'
                                }`}>
                                  {link.description}
                                </div>
                              )}
                            </div>
                            {isActive && (
                              <motion.div 
                                className="w-1 h-8 bg-gradient-to-b from-blue-400 to-cyan-400 rounded-sm shadow-sm"
                                layoutId="activeIndicator"
                                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                              />
                            )}
                          </>
                        )}
                      </NavLink>
                    </motion.div>
                  )
                )}
              </nav>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              <motion.button
                onClick={() => {
                  handleLogout()
                  setOpen(false)
                }}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-all duration-200 shadow-sm hover:shadow-md"
              >
                <LogOut size={18} />
                <span>Cerrar sesión</span>
              </motion.button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* 🔹 Fondo oscuro al abrir menú móvil */}
      {open && (
        <motion.div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setOpen(false)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        />
      )}
    </>
  )
}
