import React, { useState } from 'react'
import Tabs from '../components/Tabs'
import SectionTitle from '../components/SectionTitle'

// Importar vistas individuales
import Reports from './Reports'
import Conflicts from './Conflicts'
import AuditLogs from './AuditLogs'
import Schedules from './Schedules'

export default function System() {
  const [activeTab, setActiveTab] = useState('reports')

  const tabs = [
    { id: 'reports', label: 'Reportes' },
    { id: 'conflicts', label: 'Conflictos' },
    { id: 'audit', label: 'Auditoría' },
    { id: 'schedules', label: 'Horarios Asignados' },
  ]

  return (
    <div className="space-y-6">
      <SectionTitle 
        title="Control del Sistema" 
        subtitle="Monitorea reportes, conflictos y auditorías" 
      />
      
      <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="mt-6">
        {activeTab === 'reports' && <Reports />}
        {activeTab === 'conflicts' && <Conflicts />}
        {activeTab === 'audit' && <AuditLogs />}
        {activeTab === 'schedules' && <Schedules />}
      </div>
    </div>
  )
}
