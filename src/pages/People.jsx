import React, { useState } from 'react'
import Tabs from '../components/Tabs'
import SectionTitle from '../components/SectionTitle'

// Importar vistas individuales
import Teachers from './Teachers'
import Students from './Students'

export default function People() {
  const [activeTab, setActiveTab] = useState('teachers')

  const tabs = [
    { id: 'teachers', label: 'Profesores' },
    { id: 'students', label: 'Estudiantes' },
  ]

  return (
    <div className="space-y-6">
      <SectionTitle 
        title="Gestión de Personas" 
        subtitle="Administra profesores y estudiantes" 
      />
      
      <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="mt-6">
        {activeTab === 'teachers' && <Teachers />}
        {activeTab === 'students' && <Students />}
      </div>
    </div>
  )
}
