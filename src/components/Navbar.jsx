import React, { useContext, useState } from 'react'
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
  Sparkles
} from 'lucide-react'
import { AuthContext } from '../context/AuthContext'
import { motion, AnimatePresence } from 'framer-motion'

export default function Navbar() {
  const { logout } = useContext(AuthContext)
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const linkClass = ({ isActive }) =>
    `group relative flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${
      isActive
        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/30'
        : 'text-gray-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 hover:text-blue-700 hover:translate-x-1'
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
      gradient: 'from-blue-500 to-cyan-500'
    },
    { section: 'Datos Base', color: 'text-blue-600' },
    { 
      title: 'Catálogos', 
      to: '/dashboard/catalogs',
      icon: BookOpen,
      gradient: 'from-green-500 to-emerald-500',
      description: 'Cursos, Mallas, Aulas'
    },
    { 
      title: 'Personas', 
      to: '/dashboard/people',
      icon: Users,
      gradient: 'from-purple-500 to-pink-500',
      description: 'Profesores y Estudiantes'
    },
    { section: 'Procesos', color: 'text-purple-600' },
    { 
      title: 'Planificación', 
      to: '/dashboard/planning',
      icon: CalendarDays,
      gradient: 'from-orange-500 to-red-500',
      description: 'Semestres y Ofertas'
    },
    { 
      title: 'Inscripciones', 
      to: '/dashboard/enrollments',
      icon: FileText,
      gradient: 'from-teal-500 to-cyan-500',
      description: 'Matrículas'
    },
    { section: 'Sistema', color: 'text-gray-600' },
    { 
      title: 'Control', 
      to: '/dashboard/system',
      icon: Settings,
      gradient: 'from-indigo-500 to-blue-500',
      description: 'Reportes y Auditoría'
    },
    { 
      title: 'Usuarios', 
      to: '/dashboard/users',
      icon: User,
      gradient: 'from-gray-600 to-gray-700',
      description: 'Gestión de accesos'
    },
  ]

  return (
    <>
      {/* 🔹 Botón hamburguesa (solo móvil) */}
      <div className="lg:hidden fixed top-0 left-0 w-full bg-white/95 backdrop-blur-md shadow-md z-40 flex justify-between items-center px-4 py-3">
        <div className="flex items-center gap-2">
          <Sparkles size={24} className="text-blue-600" />
          <h2 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Planner
          </h2>
        </div>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => setOpen(!open)}
          className="p-2 rounded-xl text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </motion.button>
      </div>

      {/* 🔹 Sidebar (desktop + móvil animado) */}
      <AnimatePresence>
        {(open || window.innerWidth >= 1024) && (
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
              {/* Header con diseño mejorado */}
              <div className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 opacity-90"></div>
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30"></div>
                
                <div className="relative px-6 py-8">
                  <motion.div 
                    className="flex items-center gap-3 mb-2"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="p-2 bg-white/20 backdrop-blur-sm rounded-xl">
                      <Sparkles size={28} className="text-white" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white leading-tight">
                        Planner
                      </h2>
                      <p className="text-xs text-blue-100">Sistema Académico</p>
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
                            <div className={`p-2 rounded-lg transition-all duration-300 ${
                              isActive 
                                ? 'bg-white/20 shadow-lg' 
                                : 'bg-gray-100 group-hover:bg-white group-hover:shadow-md'
                            }`}>
                              <link.icon size={18} className={isActive ? 'text-white' : 'text-gray-600 group-hover:text-blue-600'} />
                            </div>
                            <div className="flex-1">
                              <div className="font-semibold">{link.title}</div>
                              {link.description && (
                                <div className={`text-xs ${isActive ? 'text-blue-100' : 'text-gray-500'}`}>
                                  {link.description}
                                </div>
                              )}
                            </div>
                            {isActive && (
                              <motion.div
                                layoutId="activeIndicator"
                                className="w-1 h-8 bg-white rounded-full shadow-lg"
                                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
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

            {/* Footer mejorado */}
            <div className="p-4 border-t border-gray-200 bg-gradient-to-br from-gray-50 to-white">
              <motion.button
                onClick={() => {
                  handleLogout()
                  setOpen(false)
                }}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white rounded-xl text-sm font-semibold transition-all duration-300 shadow-lg hover:shadow-xl shadow-red-500/30"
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
