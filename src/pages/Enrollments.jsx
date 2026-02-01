import React, { useState } from 'react'
import Tabs from '../components/Tabs'
import { ClipboardList } from 'lucide-react'

// Importar vistas individuales
import EnrollmentsView from './EnrollmentsView'
import StudentSections from './StudentSections'

export default function Enrollments() {
  const [activeTab, setActiveTab] = useState('enrollments')

  const tabs = [
    { id: 'enrollments', label: 'Matrículas' },
    { id: 'student-sections', label: 'Asignación a Secciones' },
  ]

  return (
    <div className="space-y-6">
      {/* Encabezado tipo catálogo base con gradiente exacto */}
      <div className="rounded-3xl bg-gradient-to-r from-[#2c3e50] to-[#1e3799] p-8 flex items-center gap-6 shadow-lg">
        <div className="p-4 bg-white/10 rounded-2xl flex items-center justify-center">
          <ClipboardList size={44} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-1">Gestión de Inscripciones</h1>
          <p className="text-blue-100 text-base md:text-lg">Administra matrículas y asignaciones de estudiantes</p>
        </div>
      </div>
      
      <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="mt-6">
        {activeTab === 'enrollments' && <EnrollmentsView />}
        {activeTab === 'student-sections' && <StudentSections />}
      </div>
    </div>
  )
}
