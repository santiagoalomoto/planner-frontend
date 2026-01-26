import React, { useState } from 'react'
import Tabs from '../components/Tabs'
import SectionTitle from '../components/SectionTitle'

// Importar vistas individuales
import Courses from './Courses'
import Rooms from './Rooms'
import Timeslots from './Timeslots'

export default function Catalogs() {
  const [activeTab, setActiveTab] = useState('courses')

  const tabs = [
    { id: 'courses', label: 'Cursos' },
    { id: 'rooms', label: 'Aulas' },
    { id: 'timeslots', label: 'Horarios' },
  ]

  return (
    <div className="space-y-6">
      <SectionTitle 
        title="Catálogos Base" 
        subtitle="Gestiona cursos, aulas y franjas horarias" 
      />
      
      <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="mt-6">
        {activeTab === 'courses' && <Courses />}
        {activeTab === 'rooms' && <Rooms />}
        {activeTab === 'timeslots' && <Timeslots />}
      </div>
    </div>
  )
}
