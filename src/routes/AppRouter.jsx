import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// 🧩 Páginas principales
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import NotFound from '../pages/NotFound';

// 🛡️ Protección de rutas
import ProtectedRoute from './ProtectedRoute';

// 📘 Nuevas vistas consolidadas
import Planning from '../pages/Planning';
import People from '../pages/People';
import Catalogs from '../pages/Catalogs';
import Enrollments from '../pages/Enrollments';
import System from '../pages/System';
import Settings from '../pages/Settings';
import Users from '../pages/Users';

// 🧱 Layout del panel
import DashboardLayout from '../layouts/DashboardLayout';

export default function AppRouter() {
  return (
    <Routes>
      {/* 🔹 Redirección inicial */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* 🔹 Rutas públicas */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* 🔹 Dashboard principal */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute roles={['admin', 'coordinator']}>
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* 🔹 Planificación de Semestre */}
      <Route
        path="/dashboard/planning"
        element={
          <ProtectedRoute roles={['admin', 'coordinator']}>
            <DashboardLayout>
              <Planning />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* 🔹 Personas (Profesores y Estudiantes) */}
      <Route
        path="/dashboard/people"
        element={
          <ProtectedRoute roles={['admin', 'coordinator']}>
            <DashboardLayout>
              <People />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* 🔹 Catálogos (Cursos, Aulas, Horarios) */}
      <Route
        path="/dashboard/catalogs"
        element={
          <ProtectedRoute roles={['admin', 'coordinator']}>
            <DashboardLayout>
              <Catalogs />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* 🔹 Inscripciones */}
      <Route
        path="/dashboard/enrollments"
        element={
          <ProtectedRoute roles={['admin', 'coordinator']}>
            <DashboardLayout>
              <Enrollments />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* 🔹 Control del Sistema */}
      <Route
        path="/dashboard/system"
        element={
          <ProtectedRoute roles={['admin', 'coordinator']}>
            <DashboardLayout>
              <System />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* 🔹 Usuarios */}
      <Route
        path="/dashboard/users"
        element={
          <ProtectedRoute roles={['admin']}>
            <DashboardLayout>
              <Users />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* 🔹 Configuración */}
      <Route
        path="/dashboard/settings"
        element={
          <ProtectedRoute roles={['admin']}>
            <DashboardLayout>
              <Settings />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* 🔹 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
