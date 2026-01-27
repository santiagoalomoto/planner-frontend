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
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-emerald-600',
    purple: 'from-purple-500 to-violet-600',
    orange: 'from-orange-500 to-amber-600',
    red: 'from-red-500 to-rose-600'
  }

  return (
    <Card hover className="p-6">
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
            whileHover={{ scale: 1.1, rotate: 5 }}
            className={`p-3 rounded-xl bg-gradient-to-br ${colors[color]} shadow-lg`}
          >
            <Icon size={24} className="text-white" />
          </motion.div>
        )}
      </div>
    </Card>
  )
}
