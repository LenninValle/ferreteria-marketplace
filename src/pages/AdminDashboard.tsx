// src/pages/AdminDashboard.tsx - DASHBOARD CON MENÚ JERÁRQUICO POR ROLES ✅
import { useAppContext } from '../contexts/AppContext'
import { Link } from 'react-router-dom'
import { usePendingOrders } from '../hooks/usePendingOrders'

export default function AdminDashboard() {
  const { user, getCurrentRole, hasPermission } = useAppContext()
  const { pendingCount } = usePendingOrders() // 🆕 Hook de notificaciones

  // 🆕 Verificar si es super admin
  const isSuperAdmin = user?.email === 'diarionoticias9@gmail.com'
  const currentRole = getCurrentRole()

  // Determinar el título y emoji según el rol
  const getRoleDisplay = () => {
    if (isSuperAdmin) return { emoji: '👑', title: 'Super Admin' }
    if (currentRole === 'administrator') return { emoji: '🔱', title: 'Administrador' }
    if (currentRole === 'manager') return { emoji: '💼', title: 'Manager' }
    if (currentRole === 'employee') return { emoji: '👨‍💼', title: 'Empleado' }
    return { emoji: '🛠️', title: 'Panel' }
  }

  const roleDisplay = getRoleDisplay()

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* MENÚ LATERAL STICKY */}
          <aside className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm overflow-hidden sticky top-24 max-h-[calc(100vh-3rem)]">
              {/* Header del menú */}
              <div className="p-6 bg-gradient-to-br from-purple-600 to-pink-600 text-white">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-xl font-bold">
                    {roleDisplay.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">
                      {roleDisplay.title}
                    </p>
                    <p className="text-xs text-purple-100 truncate">{user?.email}</p>
                  </div>
                </div>
              </div>

              {/* Contenedor scrolleable para el menú */}
              <div className="overflow-y-auto max-h-[calc(100vh-14rem)]">
                <nav className="p-4">
                  <div className="space-y-1">
                    {/* Dashboard - Activo */}
                    <div className="px-4 py-3 rounded-lg bg-purple-50 text-purple-600 font-semibold">
                      <div className="flex items-center gap-3">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-3zM14 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1h-4a1 1 0 01-1-1v-3z" />
                        </svg>
                        <span>Dashboard</span>
                      </div>
                    </div>

                    {/* Stock - TODOS LOS ROLES */}
                    <Link
                      to="/admin/stock"
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-left"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                      <span>Stock</span>
                    </Link>

                    {/* Pedidos - TODOS LOS ROLES - 🆕 CON BADGE */}
                    <Link
                      to="/admin/pedidos"
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-left relative"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                      <span>Pedidos</span>
                      {/* 🆕 Badge de notificaciones */}
                      {pendingCount > 0 && (
                        <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-semibold min-w-[20px] text-center">
                          {pendingCount}
                        </span>
                      )}
                    </Link>

                    {/* Productos - MANAGER Y SUPERIOR */}
                    {hasPermission('manager') && (
                      <Link
                        to="/admin/productos"
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-left"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                        <span>Productos</span>
                      </Link>
                    )}

                    {/* Categorías - MANAGER Y SUPERIOR */}
                    {hasPermission('manager') && (
                      <Link
                        to="/admin/categorias"
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-left"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                        <span>Categorías</span>
                      </Link>
                    )}

                    {/* Subcategorías - MANAGER Y SUPERIOR */}
                    {hasPermission('manager') && (
                      <Link
                        to="/admin/subcategories"
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-left"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                        </svg>
                        <span>Subcategorías</span>
                      </Link>
                    )}

                    {/* Ferreterías - ADMINISTRATOR Y SUPERIOR */}
                    {hasPermission('administrator') && (
                      <Link
                        to="/admin/sucursales"
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-left"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        <span>Ferreterías</span>
                      </Link>
                    )}

                    {/* Usuarios - 🔴 SOLO PARA SUPER ADMIN */}
                    {isSuperAdmin && (
                      <Link
                        to="/admin/usuarios"
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-left"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                        <span>Usuarios</span>
                        <span className="ml-auto bg-purple-100 text-purple-800 text-xs px-2 py-0.5 rounded font-semibold">👑</span>
                      </Link>
                    )}

                    {/* QR Codes - 🔴 SOLO PARA SUPER ADMIN */}
                    {isSuperAdmin && (
                      <Link
                        to="/admin/qr"
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-left"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                        </svg>
                        <span>Códigos QR</span>
                        <span className="ml-auto bg-purple-100 text-purple-800 text-xs px-2 py-0.5 rounded font-semibold">👑</span>
                      </Link>
                    )}

                    {/* Solicitudes de Ferreterías - 🔴 SOLO PARA SUPER ADMIN */}
                    {isSuperAdmin && (
                      <Link
                        to="/admin/solicitudes"
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-left"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span>Solicitudes</span>
                        <span className="ml-auto bg-purple-100 text-purple-800 text-xs px-2 py-0.5 rounded font-semibold">👑</span>
                      </Link>
                    )}
                  </div>
                </nav>

                {/* Footer del menú */}
                <div className="p-4 border-t">
                  <Link
                    to="/"
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-left"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    <span>Volver a la Tienda</span>
                  </Link>
                </div>
              </div>
            </div>
          </aside>

          {/* CONTENIDO PRINCIPAL */}
          <main className="lg:col-span-3">
            <div className="space-y-6">
              {/* Estadísticas Rápidas */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Total Pedidos</p>
                      <p className="text-3xl font-bold text-gray-900">156</p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-2xl">📦</div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Total Productos</p>
                      <p className="text-3xl font-bold text-gray-900">89</p>
                    </div>
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center text-2xl">🛍️</div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Ventas del Mes</p>
                      <p className="text-3xl font-bold text-green-600">S/. 12,450</p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-2xl">💰</div>
                  </div>
                </div>
              </div>

              {/* Accesos Rápidos */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Accesos Rápidos</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {hasPermission('manager') && (
                    <Link
                      to="/admin/productos"
                      className="flex flex-col items-center p-4 rounded-lg border-2 border-gray-200 hover:border-purple-500 hover:bg-purple-50 transition-all"
                    >
                      <div className="text-3xl mb-2">➕</div>
                      <span className="text-sm font-medium text-center">Nuevo Producto</span>
                    </Link>
                  )}

                  <Link
                    to="/admin/pedidos"
                    className="flex flex-col items-center p-4 rounded-lg border-2 border-gray-200 hover:border-purple-500 hover:bg-purple-50 transition-all"
                  >
                    <div className="text-3xl mb-2">📋</div>
                    <span className="text-sm font-medium text-center">Ver Pedidos</span>
                  </Link>

                  {hasPermission('administrator') && (
                    <Link
                      to="/admin/sucursales"
                      className="flex flex-col items-center p-4 rounded-lg border-2 border-gray-200 hover:border-purple-500 hover:bg-purple-50 transition-all"
                    >
                      <div className="text-3xl mb-2">🏪</div>
                      <span className="text-sm font-medium text-center">Gestionar Ferreterías</span>
                    </Link>
                  )}

                  <Link
                    to="/admin/stock"
                    className="flex flex-col items-center p-4 rounded-lg border-2 border-gray-200 hover:border-purple-500 hover:bg-purple-50 transition-all"
                  >
                    <div className="text-3xl mb-2">📦</div>
                    <span className="text-sm font-medium text-center">Control de Stock</span>
                  </Link>
                </div>
              </div>

              {/* Pedidos Recientes */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Pedidos Recientes</h2>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
                  <div key={i} className="border-b py-4 last:border-b-0">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">Pedido #{1000 + i}</p>
                        <p className="text-sm text-gray-600">Cliente ejemplo {i}</p>
                      </div>
                      <p className="font-bold text-green-600">S/. {(Math.random() * 500 + 50).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}