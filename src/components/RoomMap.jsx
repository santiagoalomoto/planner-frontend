import React, { useState } from 'react'
import { Armchair, User, X } from 'lucide-react'

/**
 * RoomMap - Visualización del mapeado de un aula
 * Muestra la distribución de asientos por horario
 * @param {Object} room - Información del aula (code, name, capacity, type)
 * @param {Array} sections - Secciones asignadas a esta aula
 * @param {boolean} isOpen - Si el modal está abierto
 * @param {Function} onClose - Función para cerrar el modal
 */
export default function RoomMap({ room, sections = [], isOpen, onClose }) {
  const [selectedTimeslot, setSelectedTimeslot] = useState(null)
  
  if (!isOpen) return null
  
  console.log('RoomMap - Secciones recibidas:', sections)
  
  // Obtener horarios únicos de las secciones en esta aula
  const timeslots = sections
    .filter(s => s.assigned_timeslot)
    .map(s => ({
      id: s.assigned_timeslot.id,
      display: `${s.assigned_timeslot.startTime || s.assigned_timeslot.start_time} - ${s.assigned_timeslot.endTime || s.assigned_timeslot.end_time}`,
      section: s
    }))
  
  console.log('RoomMap - Horarios disponibles:', timeslots)
  
  // Ocupación según el horario seleccionado - ESTUDIANTES REALMENTE MATRICULADOS
  const occupiedSeats = selectedTimeslot 
    ? (selectedTimeslot.section?.enrolledStudents || 0)
    : 0
  
  console.log('RoomMap - Asientos ocupados:', occupiedSeats, 'para horario:', selectedTimeslot?.display)

  // Calcular distribución óptima de filas y columnas
  const calculateLayout = (capacity) => {
    // Buscar la mejor distribución (más cuadrada posible)
    let rows = Math.ceil(Math.sqrt(capacity))
    let cols = Math.ceil(capacity / rows)
    
    // Ajustar para distribuciones más realistas
    if (capacity <= 10) {
      rows = 2
      cols = Math.ceil(capacity / 2)
    } else if (capacity <= 20) {
      rows = 3
      cols = Math.ceil(capacity / 3)
    } else if (capacity <= 40) {
      rows = 4
      cols = Math.ceil(capacity / 4)
    } else if (capacity <= 60) {
      rows = 5
      cols = Math.ceil(capacity / 5)
    } else {
      rows = 6
      cols = Math.ceil(capacity / 6)
    }
    
    return { rows, cols, total: capacity }
  }

  const layout = calculateLayout(room.capacity)

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-slate-700 via-blue-800 to-blue-900 text-white p-6 rounded-t-2xl flex justify-between items-center border-b-4 border-blue-600">
          <div className="flex-1">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Armchair size={28} />
              Distribución de Asientos - {room.name}
            </h2>
            <p className="text-slate-200 text-sm mt-1">
              Código: {room.code} | Capacidad Total: {room.capacity} asientos | Tipo: {room.type || 'Estándar'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-all"
          >
            <X size={24} />
          </button>
        </div>

        {/* Contenido */}
        <div className="p-8">
          {/* Selector de Horario */}
          <div className="mb-8 bg-gradient-to-br from-blue-50 to-cyan-50 p-6 rounded-xl border border-blue-200">
            <h3 className="font-semibold text-gray-800 mb-4">Seleccione un horario para ver la ocupación</h3>
            
            {timeslots.length === 0 ? (
              <div className="text-center py-4 text-gray-500">
                No hay secciones asignadas a esta aula en ningún horario
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {timeslots.map((ts, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedTimeslot(ts)}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      selectedTimeslot?.id === ts.id
                        ? 'border-blue-600 bg-blue-100 shadow-md'
                        : 'border-gray-300 bg-white hover:border-blue-400'
                    }`}
                  >
                    <div className="font-semibold text-gray-800">{ts.display}</div>
                    <div className="text-sm text-gray-600 mt-1">
                      Sección: {ts.section.code}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Matriculados: {ts.section.enrolledStudents || 0}/{room.capacity}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Información de ocupación */}
          {selectedTimeslot && (
            <div className="mb-6 bg-white p-4 rounded-xl border-2 border-blue-200 shadow-sm">
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Horario:</span>
                  <span className="ml-2 font-semibold text-blue-700">{selectedTimeslot.display}</span>
                </div>
                <div>
                  <span className="text-gray-600">Sección:</span>
                  <span className="ml-2 font-semibold text-blue-700">{selectedTimeslot.section.code}</span>
                </div>
                <div>
                  <span className="text-gray-600">Curso:</span>
                  <span className="ml-2 font-semibold text-blue-700">{selectedTimeslot.section.offering?.course?.name || '-'}</span>
                </div>
                <div>
                  <span className="text-gray-600">Ocupación:</span>
                  <span className={`ml-2 font-semibold ${
                    occupiedSeats === 0 ? 'text-green-600' : 
                    occupiedSeats >= layout.total ? 'text-red-600' : 'text-amber-600'
                  }`}>
                    {occupiedSeats} / {layout.total} ({Math.round((occupiedSeats / layout.total) * 100)}%)
                  </span>
                </div>
              </div>
            </div>
          )}

          {!selectedTimeslot && timeslots.length > 0 && (
            <div className="mb-6 bg-amber-50 border-l-4 border-amber-500 p-4 rounded">
              <p className="text-sm text-amber-800">
                Seleccione un horario arriba para visualizar la distribución de asientos
              </p>
            </div>
          )}

          {/* Mapa de asientos - Solo se muestra si hay un horario seleccionado */}
          {selectedTimeslot && (
            <>
              {/* Pizarra */}
              <div className="mb-8">
                <div className="bg-gradient-to-r from-slate-800 to-slate-900 text-white text-center py-4 rounded-lg border-4 border-slate-700 shadow-lg">
                  <p className="text-lg font-bold">PIZARRA / PROYECTOR</p>
                  <p className="text-xs text-slate-300 mt-1">Área frontal del aula</p>
                </div>
              </div>

              {/* Mapa de asientos */}
              <div className="space-y-4">
            {Array.from({ length: layout.rows }).map((_, rowIndex) => (
              <div
                key={rowIndex}
                className="flex justify-center gap-3"
              >
                {/* Pasillo izquierdo */}
                <div className="flex items-center justify-center w-8 text-gray-400 font-semibold text-sm">
                  {String.fromCharCode(65 + rowIndex)}
                </div>

                {/* Asientos */}
                <div className="flex gap-3 flex-wrap justify-center">
                  {Array.from({ length: layout.cols }).map((_, colIndex) => {
                    const seatNumber = rowIndex * layout.cols + colIndex + 1
                    if (seatNumber > layout.total) return null
                    
                    const isOccupied = seatNumber <= occupiedSeats

                    return (
                      <div
                        key={seatNumber}
                        className="group relative"
                      >
                        {/* Asiento */}
                        <div className={`w-14 h-14 rounded-lg flex flex-col items-center justify-center text-white shadow-md hover:shadow-xl transition-all cursor-pointer border-2 ${
                          isOccupied 
                            ? 'bg-gradient-to-br from-red-500 to-red-600 border-red-700' 
                            : 'bg-gradient-to-br from-blue-500 to-cyan-500 border-blue-600'
                        }`}>
                          {isOccupied ? <User size={20} /> : <Armchair size={20} />}
                          <span className="text-[10px] font-bold mt-0.5">{seatNumber}</span>
                        </div>

                        {/* Tooltip al hover */}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-lg">
                          Asiento {seatNumber}
                          <br />
                          Fila {String.fromCharCode(65 + rowIndex)} - Posición {colIndex + 1}
                          <br />
                          <span className={isOccupied ? 'text-red-400' : 'text-green-400'}>
                            {isOccupied ? 'Ocupado' : 'Disponible'}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Pasillo derecho */}
                <div className="flex items-center justify-center w-8 text-gray-400 font-semibold text-sm">
                  {rowIndex + 1}
                </div>
              </div>
            ))}
          </div>

          {/* Puerta */}
          <div className="mt-8">
            <div className="bg-gradient-to-r from-amber-100 to-orange-100 text-amber-800 text-center py-3 rounded-lg border-2 border-amber-400 shadow-md">
              <p className="text-sm font-bold">PUERTA DE ACCESO</p>
              <p className="text-xs text-amber-600 mt-1">Área posterior del aula</p>
            </div>
          </div>

          {/* Leyenda */}
          <div className="mt-8 flex justify-center gap-8 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-cyan-500 border-2 border-blue-600 rounded flex items-center justify-center">
                <Armchair size={14} className="text-white" />
              </div>
              <span className="text-gray-700">Disponible</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gradient-to-br from-red-500 to-red-600 border-2 border-red-700 rounded flex items-center justify-center">
                <User size={14} className="text-white" />
              </div>
              <span className="text-gray-700">Ocupado</span>
            </div>
          </div>
          </>
          )}

          {/* Botón cerrar */}
          <div className="mt-8 flex justify-center">
            <button
              onClick={onClose}
              className="px-6 py-3 bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 text-white rounded-lg font-medium transition-all shadow-md hover:shadow-lg"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
