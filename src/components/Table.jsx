import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FileSpreadsheet } from 'lucide-react'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'

export default function Table({ headers, data, title = 'Reporte de Datos' }) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const rowsPerPage = 8

  // 🔍 Filtro de búsqueda
  const filtered = useMemo(() => {
    if (!search.trim()) return data
    return data.filter((row) =>
      row.some((cell) =>
        String(cell).toLowerCase().includes(search.toLowerCase())
      )
    )
  }, [data, search])

  const totalPages = Math.ceil(filtered.length / rowsPerPage)
  const paginated = filtered.slice((page - 1) * rowsPerPage, page * rowsPerPage)

  // 🕒 Generar fecha formateada
  const getFormattedDate = () => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}_${String(d.getHours()).padStart(2, '0')}-${String(
      d.getMinutes()
    ).padStart(2, '0')}`
  }

  // 📊 Exportar Excel (solo datos legibles para usuario)
  const exportExcel = () => {
    if (!filtered.length) {
      alert('No hay datos para exportar.')
      return
    }

    // 🔹 Convertir los datos eliminando objetos y botones
    const cleanedData = filtered.map((row) =>
      row.map((cell) => {
        if (React.isValidElement(cell)) return '' // Quita botones o íconos
        if (typeof cell === 'object' && cell !== null) return JSON.stringify(cell)
        return String(cell)
      })
    )

    // 🔹 Crear hoja
    const worksheetData = [headers, ...cleanedData]
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData)

    // 🧭 Ajustar ancho dinámico
    const colWidths = headers.map((h, i) => ({
      wch: Math.max(
        h.length + 4,
        ...cleanedData.map((row) => String(row[i] || '').length + 2)
      ),
    }))
    worksheet['!cols'] = colWidths

    // 🎨 Estilo básico (bordes + encabezado azul)
    const range = XLSX.utils.decode_range(worksheet['!ref'])
    for (let R = range.s.r; R <= range.e.r; R++) {
      for (let C = range.s.c; C <= range.e.c; C++) {
        const cellRef = XLSX.utils.encode_cell({ r: R, c: C })
        if (!worksheet[cellRef]) continue
        worksheet[cellRef].s = {
          border: {
            top: { style: 'thin', color: { rgb: 'CCCCCC' } },
            left: { style: 'thin', color: { rgb: 'CCCCCC' } },
            bottom: { style: 'thin', color: { rgb: 'CCCCCC' } },
            right: { style: 'thin', color: { rgb: 'CCCCCC' } },
          },
        }
      }
    }

    // 🏷️ Encabezado con estilo (azul + negrita)
    headers.forEach((_, i) => {
      const cellRef = XLSX.utils.encode_cell({ r: 0, c: i })
      if (worksheet[cellRef]) {
        worksheet[cellRef].s = {
          font: { bold: true, color: { rgb: 'FFFFFF' } },
          fill: { fgColor: { rgb: '2563EB' } }, // azul
          alignment: { horizontal: 'center' },
          border: {
            top: { style: 'thin', color: { rgb: 'FFFFFF' } },
            bottom: { style: 'thin', color: { rgb: 'FFFFFF' } },
          },
        }
      }
    })

    // 📘 Crear libro
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Reporte')

    // 🕒 Nombre amigable
    const filename = `${title.replace(/\s+/g, '_')}_${getFormattedDate()}.xlsx`

    // 💾 Descargar
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array', cellStyles: true })
    const blob = new Blob([excelBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })
    saveAs(blob, filename)
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* 🔍 Búsqueda y Exportar */}
      <div className="flex flex-wrap justify-between items-center p-4 bg-gradient-to-r from-slate-50 to-blue-50 border-b border-gray-200 gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="9" r="7"/>
            <path d="m15 15 4 4"/>
          </svg>
          <input
            type="text"
            placeholder="Buscar en la tabla..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>
        <button
          onClick={exportExcel}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-all shadow-sm hover:shadow-md"
          title="Exportar a Excel"
        >
          <FileSpreadsheet size={18} /> Exportar Excel
        </button>
      </div>

      {/* ℹ️ Info de resultados */}
      <div className="px-4 py-2 bg-gray-50 border-b border-gray-200">
        <p className="text-sm text-gray-600">
          {filtered.length === data.length ? (
            <>Total de registros: <span className="font-semibold text-blue-700">{data.length}</span></>
          ) : (
            <><span className="font-semibold text-blue-700">{filtered.length}</span> resultados encontrados de {data.length}</>
          )}
        </p>
      </div>

      {/* 📋 Tabla mejorada */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gradient-to-r from-slate-700 to-blue-800">
            <tr>
              {headers.map((h, i) => (
                <th
                  key={i}
                  className="px-4 py-3.5 text-left text-xs font-semibold text-white uppercase tracking-wider"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <AnimatePresence>
            <motion.tbody
              className="bg-white divide-y divide-gray-200"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan={headers.length}
                    className="px-4 py-12 text-center"
                  >
                    <div className="flex flex-col items-center justify-center">
                      <svg className="w-16 h-16 text-gray-300 mb-3" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <p className="text-gray-500 font-medium">No se encontraron resultados</p>
                      <p className="text-gray-400 text-sm mt-1">Intente con otros términos de búsqueda</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginated.map((row, i) => (
                  <motion.tr
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="hover:bg-blue-50/50 transition-colors duration-150"
                  >
                    {row.map((cell, j) => (
                      <td key={j} className="px-4 py-3.5 text-sm text-gray-900 whitespace-nowrap">
                        {typeof cell === 'string' && cell.length > 100
                          ? cell.slice(0, 97) + '...'
                          : cell}
                      </td>
                    ))}
                  </motion.tr>
                ))
              )}
            </motion.tbody>
          </AnimatePresence>
        </table>
      </div>

      {/* 📄 Paginación mejorada */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row justify-between items-center px-4 py-3 bg-gray-50 border-t border-gray-200 gap-3">
          <span className="text-sm text-gray-600">
            Página <span className="font-semibold text-blue-700">{page}</span> de <span className="font-semibold">{totalPages}</span>
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                page === 1
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-700 border border-gray-300 shadow-sm hover:shadow'
              }`}
            >
              ← Anterior
            </button>
            <button
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page === totalPages || totalPages === 0}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                page === totalPages || totalPages === 0
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-700 border border-gray-300 shadow-sm hover:shadow'
              }`}
            >
              Siguiente →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
