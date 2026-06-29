import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, GraduationCap, DoorOpen, Clock } from 'lucide-react'
import Tabs from '../components/Tabs'
import SectionTitle from '../components/SectionTitle'

// Importar vistas individuales
import Courses from './Courses'
import Curriculums from './Curriculums'
import Rooms from './Rooms'
import Timeslots from './Timeslots'

export default function Catalogs() {
  const [activeTab, setActiveTab] = useState('courses')

  const tabs = [
    { id: 'courses', label: 'Cursos', icon: BookOpen },
    { id: 'curriculums', label: 'Mallas Curriculares', icon: GraduationCap },
    { id: 'rooms', label: 'Aulas', icon: DoorOpen },
    { id: 'timeslots', label: 'Horarios', icon: Clock },
  ]

  const tabInfo = {
    courses: { color: 'from-blue-600 to-blue-700', desc: 'Administre el catálogo de cursos disponibles' },
    curriculums: { color: 'from-indigo-600 to-indigo-700', desc: 'Gestione las mallas curriculares por carrera' },
    rooms: { color: 'from-teal-600 to-teal-700', desc: 'Configure las aulas y espacios físicos' },
    timeslots: { color: 'from-slate-600 to-slate-700', desc: 'Defina las franjas horarias disponibles' }
  }

  return (
    <div className="space-y-6">
      {/* Header mejorado */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-slate-700 via-blue-800 to-blue-900 rounded-xl p-6 text-white shadow-lg"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-white/10 backdrop-blur-sm rounded-lg border border-white/20">
            <BookOpen size={28} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Catálogos Base</h1>
            <p className="text-slate-200 text-sm mt-1">
              {tabInfo[activeTab].desc}
            </p>
          </div>
        </div>
      </motion.div>
      
      <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

      <motion.div 
        key={activeTab}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className="mt-6"
      >
        {activeTab === 'courses' && <Courses />}
        {activeTab === 'curriculums' && <Curriculums />}
        {activeTab === 'rooms' && <Rooms />}
        {activeTab === 'timeslots' && <Timeslots />}
      </motion.div>
    </div>
  )
}
