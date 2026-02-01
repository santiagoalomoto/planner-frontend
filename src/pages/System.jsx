import React, { useState } from 'react'
import Tabs from '../components/Tabs'
import { BarChart3 } from 'lucide-react'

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
      {/* Encabezado tipo catálogo base con gradiente exacto */}
      <div className="rounded-3xl bg-gradient-to-r from-[#2c3e50] to-[#1e3799] p-8 flex items-center gap-6 shadow-lg">
        <div className="p-4 bg-white/10 rounded-2xl flex items-center justify-center">
          <BarChart3 size={44} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-1">Control del Sistema</h1>
          <p className="text-blue-100 text-base md:text-lg">Monitorea reportes, conflictos y auditorías</p>
        </div>
      </div>
      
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
