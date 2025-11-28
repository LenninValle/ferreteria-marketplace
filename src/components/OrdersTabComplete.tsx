// OrdersTab Mejorado - CON TODAS LAS MEJORAS ✅
import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAppContext } from '../contexts/AppContext'
import * as XLSX from 'xlsx'

export const OrdersTab: React.FC = () => {
  const { supabase } = useAppContext()

  // Estado de órdenes
  const [orders, setOrders] = useState<any[]>([])
  const [filteredOrders, setFilteredOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null)
  const [orderItems, setOrderItems] = useState<any[]>([])

  // Estado de filtros
  const [branches, setBranches] = useState<any[]>([])
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    branchId: '',
    status: '',
    search: '',
    deliveryType: ''
  })

  // 🆕 Estado de paginación
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(20)

  useEffect(() => {
    loadOrders()
    loadBranches()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [orders, filters])

  // 🆕 Reset página al cambiar filtros
  useEffect(() => {
    setCurrentPage(1)
  }, [filters])

  const loadBranches = async () => {
    try {
      const { data } = await supabase
        .from('branches')
        .select('id, name')
        .order('name')

      setBranches(data || [])
    } catch (error) {
      console.error('Error cargando sucursales:', error)
    }
  }

  const loadOrders = async () => {
    try {
      setLoading(true)

      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          branches(name, address),
          user_list(email)
        `)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error cargando órdenes:', error)
        setOrders([])
      } else {
        setOrders(data || [])
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadOrderItems = async (orderId: string) => {
    try {
      const { data, error } = await supabase
        .from('order_items')
        .select(`
          *,
          products(name, sku, category)
        `)
        .eq('order_id', orderId)

      if (error) {
        console.error('Error cargando items:', error)
        setOrderItems([])
      } else {
        setOrderItems(data || [])
      }
    } catch (error) {
      console.error('Error:', error)
      setOrderItems([])
    }
  }

  const applyFilters = () => {
    let filtered = [...orders]

    // Filtro por fecha desde
    if (filters.dateFrom) {
      filtered = filtered.filter(order =>
        new Date(order.created_at) >= new Date(filters.dateFrom)
      )
    }

    // Filtro por fecha hasta
    if (filters.dateTo) {
      const endDate = new Date(filters.dateTo)
      endDate.setHours(23, 59, 59, 999)
      filtered = filtered.filter(order =>
        new Date(order.created_at) <= endDate
      )
    }

    // Filtro por sucursal
    if (filters.branchId) {
      filtered = filtered.filter(order => order.branch_id === filters.branchId)
    }

    // Filtro por estado
    if (filters.status) {
      filtered = filtered.filter(order => order.status === filters.status)
    }

    // Filtro por tipo de entrega
    if (filters.deliveryType) {
      filtered = filtered.filter(order => order.delivery_type === filters.deliveryType)
    }

    // Búsqueda por texto
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      filtered = filtered.filter(order => {
        const orderId = order.id.substring(0, 8).toLowerCase()
        const customerName = (order.customer_name || '').toLowerCase()
        const userEmail = (order.user_list?.email || '').toLowerCase()

        return orderId.includes(searchLower) ||
          customerName.includes(searchLower) ||
          userEmail.includes(searchLower)
      })
    }

    setFilteredOrders(filtered)
  }

  const clearFilters = () => {
    setFilters({
      dateFrom: '',
      dateTo: '',
      branchId: '',
      status: '',
      search: '',
      deliveryType: ''
    })
  }

  // 🆕 Exportar a Excel
  const exportToExcel = () => {
    const data = filteredOrders.map(order => ({
      'ID Orden': order.id.substring(0, 8).toUpperCase(),
      'Fecha': new Date(order.created_at).toLocaleDateString('es-PE', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }),
      'Cliente': order.customer_name || order.user_list?.email || 'N/A',
      'Email': order.user_list?.email || 'N/A',
      'Sucursal': order.branches?.name || 'N/A',
      'Estado': getStatusLabel(order.status),
      'Tipo Entrega': order.delivery_type === 'pickup' ? 'Retiro' : 'Delivery',
      'Dirección': order.delivery_type === 'home' ? `${order.customer_address}, ${order.customer_district}` : 'N/A',
      'DNI': order.customer_dni || 'N/A',
      'Subtotal': order.subtotal?.toFixed(2) || '0.00',
      'IGV': order.tax?.toFixed(2) || '0.00',
      'Costo Delivery': order.delivery_cost?.toFixed(2) || '0.00',
      'Total': order.total?.toFixed(2) || '0.00'
    }))

    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Órdenes')

    // Ajustar ancho de columnas
    const colWidths = [
      { wch: 12 }, // ID
      { wch: 18 }, // Fecha
      { wch: 25 }, // Cliente
      { wch: 30 }, // Email
      { wch: 20 }, // Sucursal
      { wch: 12 }, // Estado
      { wch: 12 }, // Tipo
      { wch: 40 }, // Dirección
      { wch: 12 }, // DNI
      { wch: 10 }, // Subtotal
      { wch: 10 }, // IGV
      { wch: 12 }, // Delivery
      { wch: 10 }  // Total
    ]
    ws['!cols'] = colWidths

    const fileName = `ordenes_${new Date().toISOString().split('T')[0]}.xlsx`
    XLSX.writeFile(wb, fileName)
  }

  // 🆕 Imprimir orden
  const printOrder = async (order: any) => {
    // Cargar items si no están cargados
    let items = orderItems
    if (selectedOrder !== order.id) {
      const { data } = await supabase
        .from('order_items')
        .select(`*, products(name, sku, category)`)
        .eq('order_id', order.id)
      items = data || []
    }

    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Orden ${order.id.substring(0, 8).toUpperCase()}</title>
        <style>
          @media print {
            @page { margin: 1cm; }
            body { margin: 0; }
          }
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            max-width: 800px;
            margin: 0 auto;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #333;
            padding-bottom: 20px;
            margin-bottom: 20px;
          }
          .header h1 { margin: 0; color: #2563eb; }
          .header p { margin: 5px 0; color: #666; }
          .section {
            margin: 20px 0;
            padding: 15px;
            border: 1px solid #ddd;
            border-radius: 8px;
          }
          .section h2 {
            margin-top: 0;
            color: #333;
            font-size: 16px;
            border-bottom: 1px solid #ddd;
            padding-bottom: 8px;
          }
          .info-row {
            display: flex;
            justify-content: space-between;
            margin: 8px 0;
          }
          .info-label { font-weight: bold; color: #555; }
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 10px;
            text-align: left;
          }
          th {
            background-color: #f3f4f6;
            font-weight: bold;
          }
          .totals {
            margin-top: 20px;
            text-align: right;
          }
          .totals div {
            margin: 5px 0;
            padding: 5px 0;
          }
          .total-final {
            font-size: 18px;
            font-weight: bold;
            color: #16a34a;
            border-top: 2px solid #333;
            padding-top: 10px;
            margin-top: 10px;
          }
          .badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: bold;
          }
          .badge-pending { background: #fef3c7; color: #92400e; }
          .badge-confirmed { background: #dbeafe; color: #1e40af; }
          .badge-processing { background: #e9d5ff; color: #6b21a8; }
          .badge-completed { background: #d1fae5; color: #065f46; }
          .badge-cancelled { background: #fee2e2; color: #991b1b; }
          .print-button {
            margin: 20px 0;
            padding: 10px 20px;
            background: #2563eb;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 14px;
          }
          @media print {
            .print-button { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🔨 FERRETERÍA</h1>
          <p>Comprobante de Orden</p>
          <p style="font-size: 20px; font-weight: bold; margin-top: 10px;">
            #${order.id.substring(0, 8).toUpperCase()}
          </p>
        </div>

        <div class="section">
          <h2>📋 Información de la Orden</h2>
          <div class="info-row">
            <span class="info-label">Fecha:</span>
            <span>${new Date(order.created_at).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Estado:</span>
            <span class="badge badge-${order.status}">${getStatusLabel(order.status)}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Tipo de Entrega:</span>
            <span>${order.delivery_type === 'pickup' ? '🏪 Retiro en Tienda' : '🚚 Delivery a Domicilio'}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Sucursal:</span>
            <span>${order.branches?.name || 'N/A'}</span>
          </div>
        </div>

        <div class="section">
          <h2>👤 Información del Cliente</h2>
          <div class="info-row">
            <span class="info-label">Nombre:</span>
            <span>${order.customer_name || 'N/A'}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Email:</span>
            <span>${order.user_list?.email || 'N/A'}</span>
          </div>
          ${order.customer_dni ? `
          <div class="info-row">
            <span class="info-label">DNI:</span>
            <span>${order.customer_dni}</span>
          </div>` : ''}
          ${order.delivery_type === 'home' && order.customer_address ? `
          <div class="info-row">
            <span class="info-label">Dirección:</span>
            <span>${order.customer_address}, ${order.customer_district}</span>
          </div>
          ${order.customer_reference ? `
          <div class="info-row">
            <span class="info-label">Referencia:</span>
            <span>${order.customer_reference}</span>
          </div>` : ''}
          ` : ''}
        </div>

        <div class="section">
          <h2>📦 Productos</h2>
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>SKU</th>
                <th>Cantidad</th>
                <th>Precio Unit.</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${items.map(item => `
                <tr>
                  <td>${item.products?.name || 'Producto'}</td>
                  <td>${item.products?.sku || 'N/A'}</td>
                  <td>${item.quantity}</td>
                  <td>S/. ${item.unit_price?.toFixed(2)}</td>
                  <td>S/. ${item.subtotal?.toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="totals">
            <div>
              <span class="info-label">Subtotal:</span>
              <span>S/. ${(order.subtotal || 0).toFixed(2)}</span>
            </div>
            <div>
              <span class="info-label">IGV (18%):</span>
              <span>S/. ${(order.tax || 0).toFixed(2)}</span>
            </div>
            ${order.delivery_type === 'home' && order.delivery_cost > 0 ? `
            <div>
              <span class="info-label">Costo de Delivery:</span>
              <span>S/. ${order.delivery_cost.toFixed(2)}</span>
            </div>` : ''}
            <div class="total-final">
              <span class="info-label">TOTAL:</span>
              <span>S/. ${order.total?.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <button class="print-button" onclick="window.print()">🖨️ Imprimir</button>

        <script>
          // Auto-print después de cargar
          window.onload = function() {
            setTimeout(() => window.print(), 500);
          }
        </script>
      </body>
      </html>
    `

    printWindow.document.write(html)
    printWindow.document.close()
  }

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId)

      if (error) {
        alert('Error actualizando: ' + error.message)
        return
      }

      setOrders(prevOrders =>
        prevOrders.map(order =>
          order.id === orderId
            ? { ...order, status: newStatus, updated_at: new Date().toISOString() }
            : order
        )
      )

      alert('✅ Estado actualizado')
    } catch (error) {
      console.error('Error:', error)
      alert('Error actualizando estado')
    }
  }

  const toggleOrderDetails = (orderId: string) => {
    if (selectedOrder === orderId) {
      setSelectedOrder(null)
      setOrderItems([])
    } else {
      setSelectedOrder(orderId)
      loadOrderItems(orderId)
    }
  }

  const getStatusBadge = (status: string) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      processing: 'bg-purple-100 text-purple-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    }
    return badges[status as keyof typeof badges] || 'bg-gray-100 text-gray-800'
  }

  const getStatusLabel = (status: string) => {
    const labels = {
      pending: 'Pendiente',
      confirmed: 'Confirmado',
      processing: 'Procesando',
      completed: 'Completado',
      cancelled: 'Cancelado'
    }
    return labels[status as keyof typeof labels] || status
  }

  const getDeliveryBadge = (deliveryType: string) => {
    return deliveryType === 'pickup'
      ? 'bg-blue-100 text-blue-800'
      : 'bg-green-100 text-green-800'
  }

  const getDeliveryLabel = (deliveryType: string) => {
    return deliveryType === 'pickup' ? '🏪 Retiro' : '🚚 Delivery'
  }

  // 🆕 Cálculos de paginación
  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentOrders = filteredOrders.slice(indexOfFirstItem, indexOfLastItem)
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage)

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md border p-12 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Cargando órdenes...</p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6">
      {/* 🆕 Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm">
        <Link to="/admin" className="text-blue-600 hover:text-blue-700 font-medium">
          Dashboard
        </Link>
        <span className="text-gray-400">›</span>
        <span className="text-gray-900 font-medium">Gestión de Órdenes</span>
      </nav>

      <div className="space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md border p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold">🛍️ Gestión de Órdenes</h2>
              <p className="text-sm sm:text-base text-gray-600 mt-1">
                Mostrando {currentOrders.length} de {filteredOrders.length} órdenes
                {filteredOrders.length !== orders.length && ` (${orders.length} total)`}
              </p>
            </div>
            <div className="flex gap-2">
              {/* 🆕 Botón Exportar */}
              <button
                onClick={exportToExcel}
                disabled={filteredOrders.length === 0}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed"
              >
                📊 Exportar Excel
              </button>
              <button
                onClick={loadOrders}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm sm:text-base"
              >
                🔄 Recargar
              </button>
            </div>
          </div>

          {/* FILTROS AVANZADOS */}
          <div className="border-t pt-4">
            <h3 className="font-semibold mb-3 text-sm sm:text-base">🔍 Filtros</h3>

            {/* Fila 1: Fechas y Sucursal */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Desde</label>
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                  className="w-full border rounded px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Hasta</label>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                  className="w-full border rounded px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Sucursal</label>
                <select
                  value={filters.branchId}
                  onChange={(e) => setFilters({ ...filters, branchId: e.target.value })}
                  className="w-full border rounded px-3 py-2 text-sm"
                >
                  <option value="">Todas</option>
                  {branches.map(branch => (
                    <option key={branch.id} value={branch.id}>{branch.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Estado</label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  className="w-full border rounded px-3 py-2 text-sm"
                >
                  <option value="">Todos</option>
                  <option value="pending">Pendiente</option>
                  <option value="confirmed">Confirmado</option>
                  <option value="processing">Procesando</option>
                  <option value="completed">Completado</option>
                  <option value="cancelled">Cancelado</option>
                </select>
              </div>
            </div>

            {/* Fila 2: Tipo de Entrega y Búsqueda */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Tipo de Entrega</label>
                <select
                  value={filters.deliveryType}
                  onChange={(e) => setFilters({ ...filters, deliveryType: e.target.value })}
                  className="w-full border rounded px-3 py-2 text-sm"
                >
                  <option value="">Todos</option>
                  <option value="pickup">Retiro en Tienda</option>
                  <option value="home">Delivery</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Buscar</label>
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  placeholder="Orden, cliente o email..."
                  className="w-full border rounded px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* Botón limpiar filtros */}
            {(filters.dateFrom || filters.dateTo || filters.branchId || filters.status || filters.search || filters.deliveryType) && (
              <div className="mt-3">
                <button
                  onClick={clearFilters}
                  className="text-sm text-red-600 hover:text-red-800 font-medium"
                >
                  ✕ Limpiar Filtros
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Estadísticas rápidas por estado */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-4">
          {['pending', 'confirmed', 'processing', 'completed', 'cancelled'].map(status => {
            const count = filteredOrders.filter(o => o.status === status).length
            return (
              <div key={status} className="bg-white rounded-lg shadow-md border p-3 sm:p-4">
                <div className={`inline-block px-2 py-1 rounded-full text-xs font-semibold mb-2 ${getStatusBadge(status)}`}>
                  {getStatusLabel(status)}
                </div>
                <p className="text-lg sm:text-2xl font-bold">{count}</p>
              </div>
            )
          })}
        </div>

        {/* Lista de órdenes con info de delivery */}
        <div className="bg-white rounded-lg shadow-md border overflow-hidden">
          <div className="p-3 sm:p-4 border-b bg-gray-50">
            <h3 className="font-semibold text-base sm:text-lg">Órdenes</h3>
          </div>
          <div className="divide-y">
            {currentOrders.length === 0 ? (
              <div className="p-6 sm:p-8 text-center text-gray-500 text-sm">
                {filteredOrders.length === 0
                  ? (orders.length === 0 ? 'No hay órdenes registradas' : 'No se encontraron órdenes con los filtros aplicados')
                  : 'No hay órdenes en esta página'}
              </div>
            ) : (
              currentOrders.map(order => {
                const isExpanded = selectedOrder === order.id
                const userEmail = order.user_list?.email || 'Usuario desconocido'
                const branchName = order.branches?.name || 'Sucursal desconocida'

                return (
                  <div key={order.id} className="p-3 sm:p-4 hover:bg-gray-50 transition-colors">
                    {/* Info Principal */}
                    <div className="flex flex-col gap-3">
                      <div className="flex-1 min-w-0">
                        {/* Primera línea: Orden, Estado y Tipo de Entrega */}
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className="font-mono text-xs sm:text-sm text-gray-500 font-semibold">
                            #{order.id.substring(0, 8).toUpperCase()}
                          </span>
                          <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${getStatusBadge(order.status)}`}>
                            {getStatusLabel(order.status)}
                          </span>
                          {order.delivery_type && (
                            <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${getDeliveryBadge(order.delivery_type)}`}>
                              {getDeliveryLabel(order.delivery_type)}
                            </span>
                          )}
                          {order.delivery_type === 'home' && order.delivery_cost > 0 && (
                            <span className="text-xs text-gray-600">
                              (+ S/. {order.delivery_cost.toFixed(2)} envío)
                            </span>
                          )}
                        </div>

                        {/* Información del cliente */}
                        <div className="space-y-1 text-xs sm:text-sm mb-2">
                          <p className="truncate">
                            <strong>Cliente:</strong> {order.customer_name || userEmail}
                          </p>
                          <p className="truncate">
                            <strong>Email:</strong> {userEmail}
                          </p>

                          {/* Info específica según tipo de entrega */}
                          {order.delivery_type === 'pickup' && order.customer_dni && (
                            <p>
                              <strong>DNI:</strong> {order.customer_dni}
                            </p>
                          )}

                          {order.delivery_type === 'home' && order.customer_address && (
                            <p className="truncate">
                              <strong>Dirección:</strong> {order.customer_address}, {order.customer_district}
                            </p>
                          )}

                          <p className="truncate">
                            <strong>Sucursal:</strong> {branchName}
                          </p>
                          <p>
                            <strong>Fecha:</strong> {new Date(order.created_at).toLocaleDateString('es-PE', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>

                        {/* Total */}
                        <div className="flex items-baseline gap-2">
                          <p className="text-base sm:text-lg font-bold text-green-600">
                            Total: S/. {order.total.toFixed(2)}
                          </p>
                          {order.delivery_type === 'home' && order.delivery_cost > 0 && (
                            <p className="text-xs text-gray-600">
                              (incluye envío)
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Controles */}
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <select
                          value={order.status}
                          onChange={(e) => {
                            const newStatus = e.target.value
                            if (confirm(`¿Cambiar estado a "${getStatusLabel(newStatus)}"?`)) {
                              updateOrderStatus(order.id, newStatus)
                            } else {
                              e.target.value = order.status
                            }
                          }}
                          className="border rounded px-2 py-2 text-xs sm:text-sm flex-1 sm:flex-initial"
                        >
                          <option value="pending">Pendiente</option>
                          <option value="confirmed">Confirmado</option>
                          <option value="processing">Procesando</option>
                          <option value="completed">Completado</option>
                          <option value="cancelled">Cancelado</option>
                        </select>

                        {/* 🆕 Botón Imprimir */}
                        <button
                          onClick={() => printOrder(order)}
                          className="px-3 sm:px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap"
                        >
                          🖨️ Imprimir
                        </button>

                        <button
                          onClick={() => toggleOrderDetails(order.id)}
                          className="px-3 sm:px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap"
                        >
                          {isExpanded ? '▲ Ocultar Detalles' : '▼ Ver Detalles'}
                        </button>
                      </div>
                    </div>

                    {/* Detalles expandidos */}
                    {isExpanded && (
                      <div className="mt-4 p-3 sm:p-4 bg-gray-50 rounded-lg border">
                        <h4 className="font-semibold text-sm sm:text-base mb-3">📦 Productos en la orden:</h4>
                        {orderItems.length === 0 ? (
                          <p className="text-gray-500 text-sm text-center py-4">Cargando productos...</p>
                        ) : (
                          <div className="space-y-2">
                            {orderItems.map(item => (
                              <div key={item.id} className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 p-3 bg-white rounded border">
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium text-sm truncate">{item.products?.name || 'Producto desconocido'}</p>
                                  <p className="text-xs text-gray-600 truncate">
                                    SKU: {item.products?.sku || 'N/A'} • {item.products?.category || 'N/A'}
                                  </p>
                                </div>
                                <div className="text-left sm:text-right">
                                  <p className="text-xs text-gray-600">
                                    {item.quantity} × S/. {item.unit_price.toFixed(2)}
                                  </p>
                                  <p className="text-sm sm:text-base font-bold text-green-600">
                                    S/. {item.subtotal.toFixed(2)}
                                  </p>
                                </div>
                              </div>
                            ))}

                            {/* Resumen de la orden */}
                            <div className="mt-3 p-3 bg-blue-50 rounded border border-blue-200">
                              <div className="space-y-1 text-sm">
                                <div className="flex justify-between">
                                  <span>Subtotal:</span>
                                  <span className="font-medium">S/. {(order.subtotal || 0).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span>IGV (18%):</span>
                                  <span className="font-medium">S/. {(order.tax || 0).toFixed(2)}</span>
                                </div>
                                {order.delivery_type === 'home' && order.delivery_cost > 0 && (
                                  <div className="flex justify-between text-blue-700">
                                    <span>Delivery:</span>
                                    <span className="font-medium">S/. {order.delivery_cost.toFixed(2)}</span>
                                  </div>
                                )}
                                <div className="flex justify-between text-base font-bold text-green-600 border-t pt-2">
                                  <span>TOTAL:</span>
                                  <span>S/. {order.total.toFixed(2)}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>

          {/* 🆕 Paginación */}
          {totalPages > 1 && (
            <div className="p-4 border-t bg-gray-50">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                {/* Controles de página */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-2 border rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    ← Anterior
                  </button>
                  <span className="text-sm px-3">
                    Página {currentPage} de {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-2 border rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    Siguiente →
                  </button>
                </div>

                {/* Selector de items por página */}
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-600">Mostrar:</label>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => {
                      setItemsPerPage(Number(e.target.value))
                      setCurrentPage(1)
                    }}
                    className="border rounded px-3 py-2 text-sm"
                  >
                    <option value={10}>10 por página</option>
                    <option value={20}>20 por página</option>
                    <option value={50}>50 por página</option>
                    <option value={100}>100 por página</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}