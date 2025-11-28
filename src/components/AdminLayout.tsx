// src/components/AdminLayout.tsx - LAYOUT CON SIDEBAR PARA ADMIN 🎯
import { useState, ReactNode } from 'react'
import { AdminSidebar } from './AdminSidebar'
import { useAppContext } from '../contexts/AppContext'
import { Link } from 'react-router-dom'

interface AdminLayoutProps {
  children: ReactNode
  activeView: string
  onNavigate: (view: string) => void
}

export function AdminLayout({ children, activeView, onNavigate }: AdminLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const { user, logout } = useAppContext()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar - empieza debajo del header */}
      <AdminSidebar
        activeView={activeView}
        onNavigate={onNavigate}
        isMobileOpen={isSidebarOpen}
        onMobileClose={() => setIsSidebarOpen(false)}
      />

      {/* Contenido Principal */}
      <div className="lg:pl-64">
        {/* Top Bar - SIN sticky, scrollea todo */}
        <header className="bg-white border-b border-gray-200">
          <div className="flex items-center justify-between px-4 py-3">
            {/* Botón menú móvil */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* Título - VISIBLE DE NUEVO */}
            <div className="flex-1 lg:flex-initial">
              <h1 className="text-lg sm:text-xl font-bold text-gray-900">
                Panel de Administración
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 hidden sm:block">
                Bienvenido, {user?.email}
              </p>
            </div>

            {/* Acciones rápidas */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Botón volver al sitio */}
              <Link
                to="/"
                className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                <span className="hidden md:inline">Ver Sitio</span>
              </Link>

              {/* Usuario dropdown */}
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold text-sm">
                  {user?.email?.charAt(0).toUpperCase() || 'A'}
                </div>
                
                <button
                  onClick={logout}
                  className="hidden sm:flex items-center gap-1 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  <span>Salir</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Contenido - con padding para que no quede debajo del top bar */}
        <main className="p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}