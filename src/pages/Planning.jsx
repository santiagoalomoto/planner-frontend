import React, { useState } from 'react'
import Tabs from '../components/Tabs'
import SectionTitle from '../components/SectionTitle'

// Importar vistas individuales
import Semesters from './Semesters'
import Offerings from './Offerings'
import Sections from './Sections'
import Assignments from './Assignments'

export default function Planning() {
  const [activeTab, setActiveTab] = useState('semesters')

  const tabs = [
    { id: 'semesters', label: 'Semestres' },
    { id: 'offerings', label: 'Ofertas de Curso' },
    { id: 'sections', label: 'Secciones' },
    { id: 'assignments', label: 'Asignaciones' },
  ]

  return (
    <div className="space-y-6">
      <SectionTitle 
        title="Planificación de Semestre" 
        subtitle="Gestiona semestres, ofertas académicas y secciones" 
      />
      
      <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="mt-6">
        {activeTab === 'semesters' && <Semesters />}
        {activeTab === 'offerings' && <Offerings />}
        {activeTab === 'sections' && <Sections />}
        {activeTab === 'assignments' && <Assignments />}
      </div>
    </div>
  )
}
