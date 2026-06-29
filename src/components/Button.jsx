import React from 'react'
import { motion } from 'framer-motion'
import LoadingSpinner from './LoadingSpinner'

/**
 * 🎨 Button - Botón con diseño moderno y microinteracciones
 * Antropología: los usuarios esperan feedback táctil visual
 */
export default function Button({ 
  children, 
  onClick, 
  className = '',
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  type = 'button',
  ...props
}) {
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    success: 'btn-success',
    danger: 'btn-danger',
    ghost: 'px-4 py-2.5 hover:bg-gray-100 text-gray-700 rounded-lg font-medium transition-all duration-200 active:scale-95'
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2.5 text-base',
    lg: 'px-6 py-3 text-lg'
  }

  const isDisabled = disabled || loading

  return (
    <motion.button
      onClick={onClick}
      disabled={isDisabled}
      type={type}
      whileHover={!isDisabled ? { scale: 1.02 } : {}}
      whileTap={!isDisabled ? { scale: 0.98 } : {}}
      className={`
        ${variants[variant]} 
        ${sizes[size]}
        ${isDisabled ? 'opacity-60 cursor-not-allowed' : ''}
        ${className}
        inline-flex items-center justify-center gap-2
      `}
      {...props}
    >
      {loading ? (
        <>
          <LoadingSpinner size="sm" />
          <span>Procesando...</span>
        </>
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon size={18} />}
          {children}
          {Icon && iconPosition === 'right' && <Icon size={18} />}
        </>
      )}
    </motion.button>
  )
}