import React from 'react'
import { motion } from 'framer-motion'

/**
 * 🎨 Card - Contenedor con diseño moderno
 * Diseño de interacción: feedback visual en hover
 */
export default function Card({ 
  title,
  children, 
  className = '', 
  hover = false,
  onClick,
  gradient = false 
}) {
  const baseClass = gradient
    ? 'bg-gradient-to-br from-white to-gray-50'
    : 'bg-white'

  const hoverClass = hover || onClick
    ? 'hover:shadow-xl hover:scale-[1.02] cursor-pointer'
    : ''

  return (
    <motion.div
      className={`card ${baseClass} ${hoverClass} ${className}`}
      onClick={onClick}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={hover || onClick ? { y: -4 } : {}}
      transition={{ duration: 0.2 }}
    >
      {title && (
        <div className="mb-4 pb-3 border-b border-gray-100">
          <h2 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {title}
          </h2>
        </div>
      )}
      {children}
    </motion.div>
  )
}

// Variante: Card de estadística
export function StatCard({ icon: Icon, label, value, color = 'blue', trend }) {
  const colors = {
    blue: 'from-blue-600 to-blue-700',
    slate: 'from-slate-600 to-slate-700',
    indigo: 'from-indigo-600 to-indigo-700',
    teal: 'from-teal-600 to-teal-700',
    cyan: 'from-cyan-600 to-cyan-700',
    green: 'from-green-600 to-emerald-700',
    purple: 'from-purple-600 to-violet-700',
    orange: 'from-orange-600 to-amber-700',
    red: 'from-red-600 to-rose-700'
  }

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300 }}
      className="bg-white rounded-lg shadow-sm hover:shadow-lg border border-gray-200 hover:border-blue-300 transition-all duration-300 p-6"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{label}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {trend !== undefined && (
            <p className={`text-sm mt-2 font-semibold ${
              trend > 0 ? 'text-green-600' : trend < 0 ? 'text-red-600' : 'text-gray-600'
            }`}>
              {trend > 0 ? '↑' : trend < 0 ? '↓' : '•'} {Math.abs(trend)}%
            </p>
          )}
        </div>
        {Icon && (
          <motion.div
            whileHover={{ scale: 1.15, rotate: 10 }}
            transition={{ type: "spring", stiffness: 400 }}
            className={`p-3 rounded-lg bg-gradient-to-br ${colors[color]} shadow-md`}
          >
            <Icon size={28} className="text-white" />
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
