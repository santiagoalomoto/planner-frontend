import React, { useEffect, useState } from 'react';
import api from '../api/axiosConfig';
import Table from '../components/Table';
import Button from '../components/Button';
import Modal from '../components/Modal';
import { AlertTriangle } from 'lucide-react';

export default function Conflicts() {
  const [conflicts, setConflicts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [type, setType] = useState('');
  const [entityType, setEntityType] = useState('');
  const [entityId, setEntityId] = useState('');
  const [description, setDescription] = useState('');
  const [professors, setProfessors] = useState([]);
  const [students, setStudents] = useState([]);

  // Cargar conflictos
  const fetchConflicts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/conflicts');
      setConflicts(res.data);
    } catch (err) {
      console.error('❌ Error al cargar conflictos:', err.response?.data || err);
      alert('No se pudieron cargar los conflictos.');
    } finally {
      setLoading(false);
    }
  };

  // Cargar entidades
  const fetchEntities = async () => {
    try {
      // Obtener profesores y estudiantes desde sus endpoints respectivos.
      // Antes se usaba `/users?role=student` (devuelve registros de la tabla users),
      // pero el servicio backend busca el nombre en la tabla `students` por `student.id`.
      // Por eso es importante pedir `/students` aquí para que los ids coincidan.
      const [profRes, stuRes] = await Promise.all([api.get('/teachers'), api.get('/students')]);
      setProfessors(profRes.data || []);
      setStudents(stuRes.data || []);
    } catch (err) {
      console.error('❌ Error al cargar entidades:', err.response?.data || err);
    }
  };

  useEffect(() => {
    fetchConflicts();
    fetchEntities();
  }, []);

  // Crear conflicto
  const createConflict = async (e) => {
    e.preventDefault();
    if (!type || !description) return;

    try {
      await api.post('/conflicts', {
        type,
        entity_type: entityType || undefined,
        entity_id: entityId || undefined,
        description,
      });

      setShowModal(false);
      setType('');
      setEntityType('');
      setEntityId('');
      setDescription('');
      fetchConflicts();
    } catch (err) {
      console.error('❌ Error al crear conflicto:', err.response?.data || err);
      alert(`No se pudo crear el conflicto. Error: ${err.response?.data?.message || err.message}`);
    }
  };

  const entityOptions = entityType === 'professor' ? professors : students;

  return (
    <div>
      {/* Encabezado mejorado */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-blue-600/10 rounded-xl">
          <AlertTriangle size={32} className="text-blue-700" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-blue-900">Conflictos</h2>
          <p className="text-blue-700 text-sm mt-1">Detecta y gestiona conflictos del sistema</p>
        </div>
      </div>

      {/* Contenido */}
      <div className="space-y-6">
        <div className="flex justify-end">
          <Button onClick={() => setShowModal(true)}>+ Nuevo Conflicto</Button>
        </div>

        {loading ? (
          <p>Cargando conflictos...</p>
        ) : conflicts.length === 0 ? (
          <p>No se encontraron conflictos.</p>
        ) : (
          <Table
            headers={['Tipo', 'Entidad', 'Descripción']}
            data={conflicts.map((c) => [c.type, c.entity_name || '-', c.description])}
          />
        )}
      </div>

      <Modal open={showModal} title="Nuevo Conflicto" onClose={() => setShowModal(false)}>
        <form onSubmit={createConflict} className="space-y-6">
          {/* Tipo de Conflicto */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              Tipo de Conflicto <span className="text-red-500">*</span>
              <span className="text-xs text-gray-500 font-normal">(Ej: Aula ocupada)</span>
            </label>
            <input
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              placeholder="Aula ocupada, Horario duplicado, etc."
              value={type}
              onChange={(e) => setType(e.target.value)}
              required
            />
          </div>

          {/* Entidad Relacionada */}
          <div className="space-y-4 pt-4 border-t-2 border-gray-100">
            <h3 className="text-sm font-bold text-blue-900">Entidad Relacionada (Opcional)</h3>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Tipo de Entidad</label>
              <select
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
                value={entityType}
                onChange={(e) => {
                  setEntityType(e.target.value);
                  setEntityId('');
                }}
              >
                <option value="">-- Sin asignar --</option>
                <option value="professor">Profesor</option>
                <option value="student">Estudiante</option>
              </select>
            </div>

            {entityType && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Selecciona {entityType === 'professor' ? 'Profesor' : 'Estudiante'}
                </label>
                <select
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
                  value={entityId}
                  onChange={(e) => setEntityId(e.target.value)}
                >
                  <option value="">-- Sin seleccionar --</option>
                  {entityOptions.map((ent) => (
                    <option key={ent.id} value={ent.id}>
                      {ent.name || ent.username}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              Descripción <span className="text-red-500">*</span>
            </label>
            <textarea
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors resize-none"
              placeholder="Detalla el conflicto identificado..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
            />
          </div>

          <div className="flex gap-4 pt-4 border-t-2 border-gray-100">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold transition-all border-2 border-gray-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-gradient-to-r from-slate-700 to-blue-800 hover:from-slate-800 hover:to-blue-900 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl"
            >
              Guardar Conflicto
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
