// src/components/AdminSidebar.tsx - SIDEBAR PROFESIONAL PARA ADMIN 🎨
import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

interface MenuItem {
  id: string
  label: string
  icon: string
  path?: string
  onClick?: () => void
  badge?: number
}

interface AdminSidebarProps {
  onNavigate: (view: string) => void
  activeView: string
  isMobileOpen: boolean
  onMobileClose: () => void
}

export function AdminSidebar({
  onNavigate,
  activeView,
  isMobileOpen,
  onMobileClose
}: AdminSidebarProps) {
  const navigate = useNavigate()
  const location = useLocation()

  const menuItems: MenuItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: '📊',
      onClick: () => onNavigate('dashboard')
    },
    {
      id: 'products',
      label: 'Productos',
      icon: '📦',
      path: '/admin/productos'
    },
    {
      id: 'branches',
      label: 'Sucursales',
      icon: '🏪',
      path: '/admin/sucursales'
    },
    {
      id: 'solicitudes',
      label: 'Solicitudes',
      icon: '📋',
      path: '/admin/solicitudes'
    },
    {
      id: 'categories',
      label: 'Categorías',
      icon: '🏷️',
      path: '/admin/categorias'
    },
    {
      id: 'subcategories',
      label: 'Subcategorías',
      icon: '📁',
      path: '/admin/subcategories'
    },
    {
      id: 'stock',
      label: 'Stock',
      icon: '📦',
      onClick: () => onNavigate('stock')
    },
    {
      id: 'users',
      label: 'Usuarios',
      icon: '👥',
      onClick: () => onNavigate('users')
    },
    {
      id: 'orders',
      label: 'Órdenes',
      icon: '🛍️',
      onClick: () => onNavigate('orders')
    },
    {
      id: 'reports',
      label: 'Reportes',
      icon: '📈',
      onClick: () => onNavigate('reports')
    },
    {
      id: 'alerts',
      label: 'Alertas Stock',
      icon: '🔔',
      onClick: () => onNavigate('alerts')
    }
  ]

  const handleItemClick = (item: MenuItem) => {
    if (item.path) {
      navigate(item.path)
    } else if (item.onClick) {
      item.onClick()
    }

    // Cerrar sidebar en móvil
    onMobileClose()
  }

  const isActive = (item: MenuItem) => {
    if (item.path) {
      return location.pathname === item.path
    }
    return activeView === item.id
  }

  return (
    <>
      {/* Overlay para móvil */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onMobileClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-16 left-0 h-[calc(100vh-4rem)] bg-white border-r border-gray-200 z-50
          transition-transform duration-300 ease-in-out
          w-64 flex flex-col
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Header del Sidebar */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <span>🛠️</span>
              <span>Admin Panel</span>
            </h2>

            {/* Botón cerrar móvil */}
            <button
              onClick={onMobileClose}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 overflow-y-auto p-3">
          <ul className="space-y-1">
            {menuItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => handleItemClick(item)}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 rounded-lg
                    font-medium text-sm transition-all
                    ${isActive(item)
                      ? 'bg-blue-50 text-blue-600 border-l-4 border-blue-600'
                      : 'text-gray-700 hover:bg-gray-50 border-l-4 border-transparent'
                    }
                  `}
                >
                  <span className="text-xl flex-shrink-0">{item.icon}</span>
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.badge && (
                    <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer del Sidebar */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="text-xs text-gray-500 space-y-1">
            <p className="font-semibold text-gray-700">Sistema de Gestión</p>
            <p>Ferretería v1.0</p>
            <p>© 2025 Todos los derechos reservados</p>
          </div>
        </div>
      </aside>
    </>
  )
}