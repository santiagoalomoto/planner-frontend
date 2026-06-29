import React, { useState } from 'react'
import { motion } from 'framer-motion'

/**
 * 🎨 Input - Campo de entrada mejorado
 * UX: Estados visuales claros, feedback inmediato
 */
export default function Input({ 
  label, 
  icon: Icon,
  error,
  helperText,
  className = '',
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  required = false,
  ...props 
}) {
  const [isFocused, setIsFocused] = useState(false)

  return (
    <div className={`relative ${className}`}>
      {/* Label */}
      {label && (
        <motion.label 
          className="block text-sm font-medium text-gray-700 mb-1.5"
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </motion.label>
      )}

      {/* Input container */}
      <div className="relative">
        {/* Ícono */}
        {Icon && (
          <motion.div 
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            animate={{ 
              color: isFocused ? '#3b82f6' : '#9ca3af',
              scale: isFocused ? 1.1 : 1
            }}
          >
            <Icon size={18} />
          </motion.div>
        )}

        {/* Input field */}
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
          className={`
            input-field
            ${Icon ? 'pl-10' : ''}
            ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}
          `}
        />

        {/* Error indicator */}
        {error && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute right-3 top-1/2 -translate-y-1/2"
          >
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          </motion.div>
        )}
      </div>

      {/* Helper text o error */}
      {(helperText || error) && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className={`text-xs mt-1.5 ${
            error ? 'text-red-600 font-medium' : 'text-gray-500'
          }`}
        >
          {error || helperText}
        </motion.p>
      )}
    </div>
  )
}

// Textarea mejorado
export function Textarea({ label, error, helperText, className = '', ...props }) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          {label}
          {props.required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <textarea
        {...props}
        className={`
          input-field resize-none
          ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}
        `}
      />

      {(helperText || error) && (
        <p className={`text-xs mt-1.5 ${
          error ? 'text-red-600 font-medium' : 'text-gray-500'
        }`}>
          {error || helperText}
        </p>
      )}
    </div>
  )
}

// Select mejorado
export function Select({ label, error, helperText, className = '', children, ...props }) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          {label}
          {props.required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <select
        {...props}
        className={`
          input-field cursor-pointer
          ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}
        `}
      >
        {children}
      </select>

      {(helperText || error) && (
        <p className={`text-xs mt-1.5 ${
          error ? 'text-red-600 font-medium' : 'text-gray-500'
        }`}>
          {error || helperText}
        </p>
      )}
    </div>
  )
}
