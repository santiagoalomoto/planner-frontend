import React, { useState, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { motion } from "framer-motion";
import { GraduationCap, Lock, User, ArrowRight } from "lucide-react";

export default function Login() {
  const { login } = useContext(AuthContext);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      await login(username, password);
    } catch (err) {
      setError(err?.response?.data?.message || "Credenciales incorrectas");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-blue-50 to-cyan-50 p-4">
      <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8 items-center">
        
        {/* Panel Izquierdo - Información */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="hidden md:block"
        >
          <div className="bg-gradient-to-br from-slate-700 via-blue-800 to-blue-900 p-12 rounded-3xl shadow-2xl text-white">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <GraduationCap size={40} />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Sistema de Planificación</h1>
                <p className="text-blue-200 text-sm">Gestión Académica Integral</p>
              </div>
            </div>
            
            <div className="space-y-4 mt-8">
              <div className="flex items-start gap-3 bg-white/10 p-4 rounded-xl backdrop-blur-sm">
                <div className="w-2 h-2 bg-cyan-400 rounded-full mt-2"></div>
                <div>
                  <h3 className="font-semibold text-lg">Gestión Completa</h3>
                  <p className="text-blue-100 text-sm">Administra cursos, profesores, aulas y horarios desde una sola plataforma</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 bg-white/10 p-4 rounded-xl backdrop-blur-sm">
                <div className="w-2 h-2 bg-cyan-400 rounded-full mt-2"></div>
                <div>
                  <h3 className="font-semibold text-lg">Visualización Inteligente</h3>
                  <p className="text-blue-100 text-sm">Mapeo de aulas en tiempo real y detección de conflictos automática</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 bg-white/10 p-4 rounded-xl backdrop-blur-sm">
                <div className="w-2 h-2 bg-cyan-400 rounded-full mt-2"></div>
                <div>
                  <h3 className="font-semibold text-lg">Control Total</h3>
                  <p className="text-blue-100 text-sm">Seguimiento de matrículas, asignaciones y ocupación de recursos</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Panel Derecho - Formulario */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full"
        >
          <div className="bg-white p-8 md:p-12 rounded-3xl shadow-2xl border border-gray-100">
            <div className="text-center mb-8">
              <div className="inline-block p-3 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-2xl mb-4">
                <Lock size={32} className="text-blue-700" />
              </div>
              <h2 className="text-3xl font-bold text-gray-800 mb-2">
                Iniciar Sesión
              </h2>
              <p className="text-gray-500">
                Accede a tu panel de administración
              </p>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg mb-6"
              >
                <p className="text-sm font-medium">{error}</p>
              </motion.div>
            )}

            <form onSubmit={submit} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Usuario
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User size={20} className="text-gray-400" />
                  </div>
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ingresa tu usuario"
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Contraseña
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock size={20} className="text-gray-400" />
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    autoComplete="current-password"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-slate-700 via-blue-800 to-blue-900 hover:from-slate-800 hover:via-blue-900 hover:to-blue-950 text-white font-semibold py-4 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-wait flex items-center justify-center gap-2 group"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Verificando...</span>
                  </>
                ) : (
                  <>
                    <span>Acceder al Sistema</span>
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-gray-600 text-sm">
                ¿No tienes cuenta?{" "}
                <Link
                  to="/register"
                  className="text-blue-700 hover:text-blue-800 font-semibold hover:underline transition-colors"
                >
                  Crear una cuenta
                </Link>
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100">
              <p className="text-center text-xs text-gray-500">
                Sistema protegido con encriptación de datos
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
