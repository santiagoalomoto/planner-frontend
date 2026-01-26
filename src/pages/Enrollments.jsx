import React, { useState } from 'react'
import Tabs from '../components/Tabs'
import SectionTitle from '../components/SectionTitle'

// Importar vistas individuales
import EnrollmentsView from './EnrollmentsView'
import StudentSections from './StudentSections'

export default function Enrollments() {
  const [activeTab, setActiveTab] = useState('enrollments')

  const tabs = [
    { id: 'enrollments', label: 'Matriculas' },
    { id: 'student-sections', label: 'Asignacion a Secciones' },
  ]

  return (
    <div className="space-y-6">
      <SectionTitle 
        title="Gestion de Inscripciones" 
        subtitle="Administra matriculas y asignaciones de estudiantes" 
      />
      
      <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="mt-6">
        {activeTab === 'enrollments' && <EnrollmentsView />}
        {activeTab === 'student-sections' && <StudentSections />}
      </div>
    </div>
  )
}
