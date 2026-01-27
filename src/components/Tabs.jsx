import React from 'react'
import { motion } from 'framer-motion'

export default function Tabs({ tabs, activeTab, onTabChange }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-1 sticky top-0 z-10">
      <div className="flex gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`relative flex-1 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-blue-50 rounded-lg"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                />
              )}
              <span className="relative z-10 flex items-center justify-center gap-2">
                {Icon && <Icon size={18} />}
                {tab.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
