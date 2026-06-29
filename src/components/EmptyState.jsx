import React from 'react'
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'

/**
 * 🎨 EmptyState - Estado vacío amigable con ilustración
 * Diseño centrado en el usuario: comunica claramente qué hacer cuando no hay datos
 */
export default function EmptyState({ 
  icon: Icon, 
  title, 
  message, 
  action, 
  actionLabel 
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 px-4"
    >
      {/* Ícono con animación */}
      {Icon && (
        <motion.div
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: [0, 5, -5, 0]
          }}
          transition={{ 
            duration: 2,
            repeat: Infinity,
            repeatDelay: 3
          }}
          className="mb-6 p-6 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full"
        >
          <Icon size={64} className="text-blue-600" />
        </motion.div>
      )}

      {/* Título */}
      <h3 className="text-xl font-bold text-gray-900 mb-2">
        {title || 'No hay datos'}
      </h3>

      {/* Mensaje */}
      <p className="text-gray-600 text-center max-w-md mb-6">
        {message || 'Comienza agregando tu primer elemento'}
      </p>

      {/* Acción */}
      {action && actionLabel && (
        <motion.button
          onClick={action}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="btn-primary"
        >
          {actionLabel}
        </motion.button>
      )}
    </motion.div>
  )
}
