// src/pages/AccountDashboardSimple.tsx - DASHBOARD CON MENÚ LATERAL ESTILO ALIEXPRESS
import { useState } from 'react'
import { useAppContext } from '../contexts/AppContext'
import { useMyOrders } from '../hooks/useMyOrders'
import { Link, useLocation } from 'react-router-dom'
import { RecentlyViewed } from '../components/RecentlyViewed'

type MenuSection = 'cuenta' | 'pedidos'

export default function AccountDashboardSimple() {
  const { user, selectedBranch, getCurrentRole } = useAppContext()
  const { orders, loading } = useMyOrders()
  const location = useLocation()

  // Determinar sección activa desde la URL
  const getCurrentSection = (): MenuSection => {
    const searchParams = new URLSearchParams(location.search)
    const tab = searchParams.get('tab')
    if (tab === 'orders' || tab === 'pedidos') return 'pedidos'
    if (location.pathname.includes('pedidos')) return 'pedidos'
    return 'cuenta'
  }

  const [activeSection, setActiveSection] = useState<MenuSection>(getCurrentSection())
  const [statusFilter, setStatusFilter] = useState<string | null>(null)

  // Función para hacer scroll a productos vistos
  const scrollToViewed = () => {
    const element = document.getElementById('productos-vistos')
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  // Contar pedidos por estado
  const pendingCount = orders.filter(o => o.status === 'pending').length
  const processingCount = orders.filter(o => o.status === 'processing').length
  const completedCount = orders.filter(o => o.status === 'completed').length

  // Filtrar pedidos según el estado seleccionado
  const filteredOrders = statusFilter
    ? orders.filter(o => o.status === statusFilter)
    : orders

  const handleStatusFilter = (status: string | null) => {
    setStatusFilter(statusFilter === status ? null : status)
  }

  const getStatusBadge = (status: string) => {
    const badges: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      confirmed: 'bg-blue-100 text-blue-800 border-blue-300',
      processing: 'bg-purple-100 text-purple-800 border-purple-300',
      completed: 'bg-green-100 text-green-800 border-green-300',
      cancelled: 'bg-red-100 text-red-800 border-red-300'
    }
    return badges[status] || 'bg-gray-100 text-gray-800 border-gray-300'
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: 'Pendiente',
      confirmed: 'Confirmado',
      processing: 'Procesando',
      completed: 'Completado',
      cancelled: 'Cancelado'
    }
    return labels[status] || status
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* MENÚ LATERAL */}
          <aside className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm overflow-hidden sticky top-24 max-h-[calc(100vh-5rem)] overflow-y-auto">
              {/* Header del menú con avatar */}
              <div className="p-6 bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-xl font-bold">
                    {user?.email?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">
                      {user?.email?.split('@')[0] || 'Usuario'}
                    </p>
                    <p className="text-xs text-blue-100 truncate">
                      {user?.email}
                    </p>
                  </div>
                </div>
              </div>

              {/* Opciones del menú */}
              <nav className="p-4">
                <div className="space-y-1">
                  {/* Mi Cuenta */}
                  <button
                    onClick={() => setActiveSection('cuenta')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${activeSection === 'cuenta'
                      ? 'bg-blue-50 text-blue-600 font-semibold'
                      : 'text-gray-700 hover:bg-gray-50'
                      }`}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span>Mi Cuenta</span>
                  </button>

                  {/* Mis Pedidos */}
                  <button
                    onClick={() => setActiveSection('pedidos')}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition-colors text-left ${activeSection === 'pedidos'
                      ? 'bg-blue-50 text-blue-600 font-semibold'
                      : 'text-gray-700 hover:bg-gray-50'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                      <span>Mis Pedidos</span>
                    </div>
                    {orders.length > 0 && (
                      <span className="bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {orders.length}
                      </span>
                    )}
                  </button>
                </div>
              </nav>
            </div>
          </aside>

          {/* CONTENIDO PRINCIPAL */}
          <main className="lg:col-span-3">
            {activeSection === 'cuenta' ? (
              /* ========== SECCIÓN: MI CUENTA ========== */
              <div className="space-y-6">
                {/* Accesos Rápidos */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Accesos Rápidos</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {/* Favoritos */}
                    <button
                      onClick={() => setActiveSection('pedidos')}
                      className="flex flex-col items-center p-4 rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all"
                    >
                      <div className="w-12 h-12 flex items-center justify-center text-3xl mb-2">
                        ❤️
                      </div>
                      <span className="text-sm font-medium text-gray-700">Favoritos</span>
                      <span className="text-xs text-gray-400 mt-1">Próximamente</span>
                    </button>

                    {/* Vistos */}
                    <button
                      onClick={scrollToViewed}
                      className="flex flex-col items-center p-4 rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all"
                    >
                      <div className="w-12 h-12 flex items-center justify-center text-3xl mb-2">
                        👁️
                      </div>
                      <span className="text-sm font-medium text-gray-700">Vistos Recientemente</span>
                    </button>

                    {/* Cupones */}
                    <div className="flex flex-col items-center p-4 rounded-lg border-2 border-gray-200 opacity-50 cursor-not-allowed">
                      <div className="w-12 h-12 flex items-center justify-center text-3xl mb-2">
                        🎫
                      </div>
                      <span className="text-sm font-medium text-gray-700">Cupones</span>
                      <span className="text-xs text-gray-400 mt-1">Próximamente</span>
                    </div>

                    {/* Sucursales */}
                    <Link
                      to="/sucursales"
                      className="flex flex-col items-center p-4 rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all"
                    >
                      <div className="w-12 h-12 flex items-center justify-center text-3xl mb-2">
                        🏪
                      </div>
                      <span className="text-sm font-medium text-gray-700">Sucursales</span>
                    </Link>
                  </div>
                </div>

                {/* Info de Usuario */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Información Personal</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm text-gray-500">Email</label>
                      <p className="text-gray-900 font-medium">{user?.email}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Tipo de Cuenta</label>
                      <p>
                        {(() => {
                          const role = getCurrentRole()
                          if (role === 'administrator') {
                            return (
                              <span className="inline-block bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
                                👑 Administrador
                              </span>
                            )
                          } else if (role === 'manager') {
                            return (
                              <span className="inline-block bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
                                💼 Manager
                              </span>
                            )
                          } else if (role === 'employee') {
                            return (
                              <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                                👨‍💼 Empleado
                              </span>
                            )
                          } else {
                            return (
                              <span className="inline-block bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm font-medium">
                                ⭐ Cliente
                              </span>
                            )
                          }
                        })()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Sucursal Actual */}
                {selectedBranch && (
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">📍 Sucursal Actual</h2>
                    <div className="bg-blue-50 rounded-lg p-4 border-2 border-blue-200">
                      <p className="font-semibold text-gray-900 mb-1">{selectedBranch.name}</p>
                      <p className="text-sm text-gray-600">{selectedBranch.address}</p>
                      {selectedBranch.phone && (
                        <p className="text-sm text-gray-600 mt-1">📞 {selectedBranch.phone}</p>
                      )}
                    </div>
                    <Link
                      to="/sucursales"
                      className="inline-block mt-4 text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      Cambiar sucursal →
                    </Link>
                  </div>
                )}

                {/* Productos Vistos Recientemente */}
                <div id="productos-vistos">
                  <RecentlyViewed
                    limit={8}
                    title="👁️ Productos Vistos Recientemente"
                    showClearButton={true}
                  />
                </div>
              </div>
            ) : (
              /* ========== SECCIÓN: MIS PEDIDOS ========== */
              <div className="bg-white rounded-lg shadow-sm">
                {/* Header */}
                <div className="p-6 border-b">
                  <h2 className="text-2xl font-bold text-gray-900">🛍️ Mis Pedidos</h2>
                  <p className="text-gray-600 text-sm mt-1">
                    Historial completo de tus compras
                  </p>
                </div>

                {/* Estados de Pedidos */}
                {!loading && orders.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 border-b bg-gray-50">
                    {/* Pendientes */}
                    <button
                      onClick={() => handleStatusFilter('pending')}
                      className={`flex flex-col items-center p-4 rounded-lg bg-white border-2 transition-all ${statusFilter === 'pending'
                        ? 'border-yellow-500 bg-yellow-50 shadow-md'
                        : 'border-gray-200 hover:border-yellow-500'
                        }`}
                    >
                      <div className="relative mb-2">
                        <div className="text-4xl">💰</div>
                        {pendingCount > 0 && (
                          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                            {pendingCount}
                          </span>
                        )}
                      </div>
                      <span className={`text-sm font-medium text-center ${statusFilter === 'pending' ? 'text-yellow-700' : 'text-gray-700'}`}>
                        Pendientes
                      </span>
                    </button>

                    {/* Procesando */}
                    <button
                      onClick={() => handleStatusFilter('processing')}
                      className={`flex flex-col items-center p-4 rounded-lg bg-white border-2 transition-all ${statusFilter === 'processing'
                        ? 'border-purple-500 bg-purple-50 shadow-md'
                        : 'border-gray-200 hover:border-purple-500'
                        }`}
                    >
                      <div className="relative mb-2">
                        <div className="text-4xl">📦</div>
                        {processingCount > 0 && (
                          <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                            {processingCount}
                          </span>
                        )}
                      </div>
                      <span className={`text-sm font-medium text-center ${statusFilter === 'processing' ? 'text-purple-700' : 'text-gray-700'}`}>
                        Procesando
                      </span>
                    </button>

                    {/* Confirmado (En camino) */}
                    <button
                      onClick={() => handleStatusFilter('confirmed')}
                      className={`flex flex-col items-center p-4 rounded-lg bg-white border-2 transition-all ${statusFilter === 'confirmed'
                        ? 'border-blue-500 bg-blue-50 shadow-md'
                        : 'border-gray-200 hover:border-blue-500'
                        }`}
                    >
                      <div className="relative mb-2">
                        <div className="text-4xl">🚚</div>
                      </div>
                      <span className={`text-sm font-medium text-center ${statusFilter === 'confirmed' ? 'text-blue-700' : 'text-gray-700'}`}>
                        En camino
                      </span>
                    </button>

                    {/* Completados */}
                    <button
                      onClick={() => handleStatusFilter('completed')}
                      className={`flex flex-col items-center p-4 rounded-lg bg-white border-2 transition-all ${statusFilter === 'completed'
                        ? 'border-green-500 bg-green-50 shadow-md'
                        : 'border-gray-200 hover:border-green-500'
                        }`}
                    >
                      <div className="relative mb-2">
                        <div className="text-4xl">✅</div>
                        {completedCount > 0 && (
                          <span className="absolute -top-1 -right-1 bg-green-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                            {completedCount}
                          </span>
                        )}
                      </div>
                      <span className={`text-sm font-medium text-center ${statusFilter === 'completed' ? 'text-green-700' : 'text-gray-700'}`}>
                        Completados
                      </span>
                    </button>
                  </div>
                )}

                {/* Lista de Pedidos */}
                {loading ? (
                  <div className="p-12 text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Cargando pedidos...</p>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="p-12 text-center">
                    <div className="text-6xl mb-4">🛍️</div>
                    <p className="text-gray-500 text-lg mb-2">No tienes pedidos aún</p>
                    <p className="text-gray-400 text-sm mb-6">¡Empieza a comprar!</p>
                    <Link
                      to="/productos"
                      className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-medium"
                    >
                      Ver Productos
                    </Link>
                  </div>
                ) : (
                  <>
                    {/* Indicador de filtro activo */}
                    {statusFilter && (
                      <div className="p-4 bg-blue-50 border-b flex items-center justify-between">
                        <span className="text-sm text-blue-700">
                          Mostrando {filteredOrders.length} pedido(s) con estado: <strong>{getStatusLabel(statusFilter)}</strong>
                        </span>
                        <button
                          onClick={() => setStatusFilter(null)}
                          className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                        >
                          ✕ Limpiar filtro
                        </button>
                      </div>
                    )}

                    {filteredOrders.length === 0 ? (
                      <div className="p-12 text-center">
                        <div className="text-5xl mb-4">🔍</div>
                        <p className="text-gray-500 mb-2">No hay pedidos con este estado</p>
                        <button
                          onClick={() => setStatusFilter(null)}
                          className="text-blue-600 hover:text-blue-700 font-medium"
                        >
                          Ver todos los pedidos
                        </button>
                      </div>
                    ) : (
                      <div className="divide-y">
                        {filteredOrders.map((order: any) => (
                          <div key={order.id} className="p-6 hover:bg-gray-50 transition-colors">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <span className="font-mono text-sm font-semibold text-gray-700">
                                    #{order.id.substring(0, 8).toUpperCase()}
                                  </span>
                                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(order.status)}`}>
                                    {getStatusLabel(order.status)}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-600 mb-1">
                                  <strong>Sucursal:</strong> {order.branches?.name || 'N/A'}
                                </p>
                                <p className="text-sm text-gray-600">
                                  {new Date(order.created_at).toLocaleDateString('es-PE', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-2xl font-bold text-green-600">
                                  S/. {order.total.toFixed(2)}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}