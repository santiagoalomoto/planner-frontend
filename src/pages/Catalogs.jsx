import React, { useState } from 'react'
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
    { id: 'courses', label: 'Cursos' },
    { id: 'curriculums', label: 'Mallas Curriculares' },
    { id: 'rooms', label: 'Aulas' },
    { id: 'timeslots', label: 'Horarios' },
  ]

  return (
    <div className="space-y-6">
      <SectionTitle 
        title="Catálogos Base" 
        subtitle="Gestiona cursos, mallas, aulas y franjas horarias" 
      />
      
      <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="mt-6">
        {activeTab === 'courses' && <Courses />}
        {activeTab === 'curriculums' && <Curriculums />}
        {activeTab === 'rooms' && <Rooms />}
        {activeTab === 'timeslots' && <Timeslots />}
      </div>
    </div>
  )
}
