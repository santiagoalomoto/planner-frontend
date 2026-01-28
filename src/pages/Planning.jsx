import React, { useState } from 'react'
import Tabs from '../components/Tabs'
import SectionTitle from '../components/SectionTitle'
import { Sparkles, Settings } from 'lucide-react'

// Importar vistas
import AcademicPlanner from './AcademicPlanner'
import Semesters from './Semesters'
import Offerings from './Offerings'

export default function Planning() {
  const [activeTab, setActiveTab] = useState('planner')

  const tabs = [
    { id: 'planner', label: '✨ Planificador Unificado' },
    { id: 'semesters', label: 'Configuración de Semestres' },
    { id: 'offerings', label: 'Configuración de Ofertas' },
  ]

  return (
    <div className="space-y-6">
      {activeTab === 'planner' ? (
        // Vista principal sin título duplicado
        <AcademicPlanner />
      ) : (
        <>
          <SectionTitle 
            title="Configuración Avanzada" 
            subtitle="Gestiona semestres y ofertas académicas" 
          />
          
          <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

          <div className="mt-6">
            {activeTab === 'semesters' && <Semesters />}
            {activeTab === 'offerings' && <Offerings />}
          </div>
        </>
      )}
      
      {activeTab === 'planner' && (
        <div className="mt-6">
          <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />
        </div>
      )}
    </div>
  )
}
