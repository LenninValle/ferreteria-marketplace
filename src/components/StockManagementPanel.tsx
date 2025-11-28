// src/components/StockManagementPanel.tsx - VERSIÓN MEJORADA CON PESTAÑAS Y BUSCADOR
import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useAppContext } from '../contexts/AppContext'
import { useStockManagement } from '../hooks/useStockManagement'
import { useToast } from '../contexts/ToastContext'
import { Branch } from '../types'

interface StockItem {
  qty: number
  branches?: {
    id: string
    name: string
  }
}

interface StockMovement {
  id: string
  movement_type: string
  quantity: number
  previous_stock: number
  new_stock: number
  notes?: string
  created_at: string
  created_by?: string
  products?: {
    name: string
  }
  branches?: {
    name: string
  }
}

interface LowStockAlert {
  product_id: string
  product_name: string
  branch_name: string
  current_stock: number
  min_stock: number
}

interface ProductWithStock {
  id: string
  name: string
  sku?: string
  category?: string
  stock: number
}

type TabType = 'overview' | 'adjust' | 'history' | 'alerts'

export default function StockManagementPanel() {
  const { supabase, user, selectedBranch, hasPermission, getCurrentRole } = useAppContext()
  const { adjustStock, getStockHistory, getProductStockAcrossBranches, getLowStockAlerts, getAllProductsWithStock } = useStockManagement()
  const { success, error: showError } = useToast()

  // Estados existentes
  const [selectedProduct, setSelectedProduct] = useState('')
  const [selectedBranchLocal, setSelectedBranchLocal] = useState('')
  const [newQuantity, setNewQuantity] = useState('')
  const [adjustmentReason, setAdjustmentReason] = useState('')
  const [processing, setProcessing] = useState(false)
  const [stockHistory, setStockHistory] = useState<StockMovement[]>([])
  const [crossBranchStock, setCrossBranchStock] = useState<StockItem[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [branches, setBranches] = useState<Branch[]>([])
  const [lowStockAlerts, setLowStockAlerts] = useState<LowStockAlert[]>([])
  const [currentRole, setCurrentRole] = useState('customer')
  const [checkingPermissions, setCheckingPermissions] = useState(true)

  // 🆕 Nuevos estados
  const [activeTab, setActiveTab] = useState<TabType>('overview')
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [pendingAdjustment, setPendingAdjustment] = useState<any>(null)
  const [allProductsStock, setAllProductsStock] = useState<ProductWithStock[]>([])
  const [loadingStock, setLoadingStock] = useState(false)

  // Verificar permisos con delay
  useEffect(() => {
    const timer = setTimeout(() => setCheckingPermissions(false), 50)
    return () => clearTimeout(timer)
  }, [])

  // Verificar permisos al cargar
  useEffect(() => {
    if (selectedBranch) {
      const role = getCurrentRole()
      setCurrentRole(role)

      if (!hasPermission('employee')) {
        showError('No tienes permisos para gestionar stock en esta sucursal')
      }
    }
  }, [selectedBranch, getCurrentRole, hasPermission, showError])

  // Cargar productos y sucursales
  useEffect(() => {
    loadProducts()
    loadBranches()
    loadLowStockAlerts()
  }, [])

  // 🆕 Cargar stock de todos los productos cuando se selecciona la pestaña overview
  useEffect(() => {
    if (activeTab === 'overview' && selectedBranch) {
      loadAllProductsStock()
    }
  }, [activeTab, selectedBranch])

  const loadProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('id, name, sku, category')
        .order('name')

      if (error) throw error

      setProducts(data || [])
    } catch (error) {
      console.error('Error loading products:', error)
      showError('Error al cargar productos')
    }
  }

  const loadBranches = async () => {
    try {
      const { data, error } = await supabase
        .from('branches')
        .select('id, name, address, is_active, latitude, longitude, has_delivery, delivery_cost')
        .order('name')

      if (error) throw error

      setBranches(data || [])

      if (selectedBranch) {
        setSelectedBranchLocal(selectedBranch.id)
      }
    } catch (error) {
      console.error('Error loading branches:', error)
      showError('Error al cargar sucursales')
    }
  }

  const loadLowStockAlerts = async () => {
    try {
      const result = await getLowStockAlerts(10)
      if (result.success) {
        setLowStockAlerts(result.data || [])
      }
    } catch (error) {
      console.error('Error loading low stock alerts:', error)
    }
  }

  // 🆕 Cargar todos los productos con su stock
  const loadAllProductsStock = async () => {
    if (!selectedBranch) return

    setLoadingStock(true)
    try {
      const result = await getAllProductsWithStock(selectedBranch.id)

      if (result.success && result.data) {
        const productsWithStock: ProductWithStock[] = result.data.map((item: any) => ({
          id: item.products?.id || '',
          name: item.products?.name || 'Sin nombre',
          sku: item.products?.sku,
          category: item.products?.category,
          stock: item.qty || 0
        }))

        setAllProductsStock(productsWithStock)
      } else {
        setAllProductsStock([])
      }
    } catch (error) {
      console.error('Error loading all products stock:', error)
      showError('Error al cargar inventario')
    } finally {
      setLoadingStock(false)
    }
  }

  // 🆕 Filtrado de productos
  const filteredProducts = useMemo(() => {
    return allProductsStock.filter(product => {
      const matchesSearch = searchTerm === '' ||
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.sku && product.sku.toLowerCase().includes(searchTerm.toLowerCase()))

      const matchesCategory = categoryFilter === '' || product.category === categoryFilter

      return matchesSearch && matchesCategory
    })
  }, [allProductsStock, searchTerm, categoryFilter])

  // 🆕 Obtener categorías únicas
  const categories = useMemo(() => {
    const cats = new Set(allProductsStock.map(p => p.category).filter(Boolean))
    return Array.from(cats)
  }, [allProductsStock])

  // 🆕 Ajuste rápido desde la tabla
  const handleQuickAdjust = (productId: string, currentStock: number) => {
    setSelectedProduct(productId)
    setNewQuantity(currentStock.toString())
    setActiveTab('adjust')

    // Scroll al formulario
    setTimeout(() => {
      document.getElementById('adjust-form')?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

  const handleStockAdjustment = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!hasPermission('employee')) {
      showError('❌ No tienes permisos para gestionar stock')
      return
    }

    if (!selectedProduct || !selectedBranchLocal || !newQuantity) {
      showError('❌ Por favor completa todos los campos')
      return
    }

    const quantity = parseInt(newQuantity)
    if (isNaN(quantity) || quantity < 0) {
      showError('❌ La cantidad no puede ser negativa')
      return
    }

    // 🆕 Verificar si es un ajuste grande
    const currentProduct = allProductsStock.find(p => p.id === selectedProduct)
    const currentStock = currentProduct?.stock || 0
    const difference = Math.abs(quantity - currentStock)

    if (difference > 50) {
      // Mostrar modal de confirmación
      setPendingAdjustment({
        productId: selectedProduct,
        branchId: selectedBranchLocal,
        newQuantity: quantity,
        currentStock,
        reason: adjustmentReason || 'Ajuste manual'
      })
      setShowConfirmModal(true)
      return
    }

    // Si no es un ajuste grande, proceder directamente
    await executeAdjustment(selectedProduct, selectedBranchLocal, quantity, adjustmentReason || 'Ajuste manual')
  }

  // 🆕 Ejecutar ajuste (con o sin confirmación)
  const executeAdjustment = async (productId: string, branchId: string, quantity: number, reason: string) => {
    setProcessing(true)

    try {
      const result = await adjustStock(productId, branchId, quantity, reason)

      if (result.success) {
        success('✅ Stock ajustado correctamente')
        setNewQuantity('')
        setAdjustmentReason('')
        setShowConfirmModal(false)
        setPendingAdjustment(null)

        // Recargar datos
        loadStockHistory()
        loadCrossBranchStock()
        loadLowStockAlerts()
        loadAllProductsStock()
      } else {
        showError(`❌ Error: ${result.error}`)
      }
    } catch (error: any) {
      console.error('Error in stock adjustment:', error)
      showError(`❌ Error: ${error.message}`)
    } finally {
      setProcessing(false)
    }
  }

  // 🆕 Confirmar ajuste grande
  const confirmAdjustment = () => {
    if (pendingAdjustment) {
      executeAdjustment(
        pendingAdjustment.productId,
        pendingAdjustment.branchId,
        pendingAdjustment.newQuantity,
        pendingAdjustment.reason
      )
    }
  }

  const loadStockHistory = async () => {
    if (!selectedProduct || !selectedBranchLocal) return

    try {
      const result = await getStockHistory(selectedProduct, selectedBranchLocal, 20)
      if (result.success) {
        setStockHistory(result.data || [])
      } else {
        setStockHistory([])
      }
    } catch (error) {
      console.error('Error loading stock history:', error)
      setStockHistory([])
    }
  }

  const loadCrossBranchStock = async () => {
    if (!selectedProduct) return

    try {
      const result = await getProductStockAcrossBranches(selectedProduct)
      if (result.success) {
        setCrossBranchStock(result.data || [])
      } else {
        setCrossBranchStock([])
      }
    } catch (error) {
      console.error('Error loading cross branch stock:', error)
      setCrossBranchStock([])
    }
  }

  useEffect(() => {
    if (selectedProduct && selectedBranchLocal) {
      loadStockHistory()
      loadCrossBranchStock()
    }
  }, [selectedProduct, selectedBranchLocal])

  if (checkingPermissions) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!hasPermission('employee')) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <div className="text-red-600 text-4xl mb-4">🚫</div>
          <h2 className="text-xl font-bold text-red-800 mb-2">Acceso Restringido</h2>
          <p className="text-red-600 mb-4">
            No tienes permisos para gestionar stock en la sucursal seleccionada.
          </p>
          <div className="text-sm text-gray-600">
            <p>Rol actual: <span className="font-semibold capitalize">{currentRole}</span></p>
            <p>Rol requerido: <span className="font-semibold">Employee, Manager o Administrator</span></p>
          </div>
        </div>
      </div>
    )
  }

  // 🆕 Función para obtener color de stock
  const getStockColor = (stock: number) => {
    if (stock === 0) return 'text-red-600 bg-red-50'
    if (stock < 10) return 'text-yellow-600 bg-yellow-50'
    return 'text-green-600 bg-green-50'
  }

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm">
        <Link to="/admin" className="text-blue-600 hover:text-blue-700 font-medium">
          Dashboard
        </Link>
        <span className="text-gray-400">›</span>
        <span className="text-gray-900 font-medium">Gestión de Stock</span>
      </nav>

      <div className="space-y-6">
        {/* Información de permisos */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-blue-800">Permisos de Stock</h3>
              <p className="text-sm text-blue-600">
                Rol actual: <span className="font-semibold capitalize">{currentRole}</span>
                {currentRole === 'administrator' && ' ⭐ (Acceso completo)'}
                {currentRole === 'manager' && ' 🔧 (Gestión completa)'}
                {currentRole === 'employee' && ' 👨‍💼 (Gestión básica)'}
              </p>
            </div>
            <div className="text-right text-sm text-blue-600">
              <p>Sucursal: <span className="font-semibold">{selectedBranch?.name}</span></p>
              <p>Usuario: <span className="font-semibold">{user?.email}</span></p>
            </div>
          </div>
        </div>

        {/* Alertas de Stock Bajo - Siempre visible */}
        {lowStockAlerts.length > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="font-semibold text-yellow-800 mb-2 flex items-center">
              <span className="text-xl mr-2">⚠️</span>
              {lowStockAlerts.length} Producto(s) con Stock Bajo
            </h3>
            <div className="flex gap-2 flex-wrap">
              {lowStockAlerts.slice(0, 5).map((alert, index) => (
                <span
                  key={`${alert.product_id}-${index}`}
                  className="text-xs bg-white px-2 py-1 rounded border border-yellow-300"
                >
                  {alert.product_name}: <strong>{alert.current_stock}</strong>
                </span>
              ))}
              {lowStockAlerts.length > 5 && (
                <button
                  onClick={() => setActiveTab('alerts')}
                  className="text-xs text-yellow-700 hover:text-yellow-800 font-medium"
                >
                  +{lowStockAlerts.length - 5} más →
                </button>
              )}
            </div>
          </div>
        )}

        {/* 🆕 Sistema de Pestañas */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Tabs Header */}
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'overview'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                📊 Vista General
              </button>
              <button
                onClick={() => setActiveTab('adjust')}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'adjust'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                ✏️ Ajuste Manual
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'history'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                📜 Historial
              </button>
              <button
                onClick={() => setActiveTab('alerts')}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors relative ${activeTab === 'alerts'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                ⚠️ Alertas
                {lowStockAlerts.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {lowStockAlerts.length}
                  </span>
                )}
              </button>
            </nav>
          </div>

          {/* Tabs Content */}
          <div className="p-6">
            {/* TAB 1: Vista General */}
            {activeTab === 'overview' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold">Inventario Completo</h2>
                  <button
                    onClick={loadAllProductsStock}
                    disabled={loadingStock}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    🔄 Actualizar
                  </button>
                </div>

                {/* 🆕 Buscador y Filtros */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 p-4 rounded-lg">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-1">Buscar Producto</label>
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Buscar por nombre o SKU..."
                      className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Filtrar por Categoría</label>
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Todas las categorías</option>
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 🆕 Tabla de Productos */}
                {loadingStock ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Cargando inventario...</p>
                  </div>
                ) : filteredProducts.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <p className="text-gray-500">
                      {searchTerm || categoryFilter ? 'No se encontraron productos' : 'No hay productos en el inventario'}
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50 border-b">
                          <th className="p-3 text-left font-semibold">Producto</th>
                          <th className="p-3 text-left font-semibold">SKU</th>
                          <th className="p-3 text-left font-semibold">Categoría</th>
                          <th className="p-3 text-center font-semibold">Stock Actual</th>
                          <th className="p-3 text-center font-semibold">Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredProducts.map((product) => (
                          <tr key={product.id} className="border-b hover:bg-gray-50 transition-colors">
                            <td className="p-3 font-medium">{product.name}</td>
                            <td className="p-3 text-gray-600">{product.sku || '-'}</td>
                            <td className="p-3 text-gray-600">{product.category || '-'}</td>
                            <td className="p-3 text-center">
                              <span className={`inline-block px-3 py-1 rounded-full font-semibold ${getStockColor(product.stock)}`}>
                                {product.stock}
                              </span>
                            </td>
                            <td className="p-3 text-center">
                              <button
                                onClick={() => handleQuickAdjust(product.id, product.stock)}
                                className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                              >
                                Ajustar
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="mt-4 text-sm text-gray-600 text-center">
                      Mostrando {filteredProducts.length} de {allProductsStock.length} productos
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: Ajuste Manual */}
            {activeTab === 'adjust' && (
              <div>
                <h2 className="text-xl font-bold mb-4">Ajuste Manual de Stock</h2>

                <form id="adjust-form" onSubmit={handleStockAdjustment} className="p-4 border rounded-lg bg-gray-50 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Producto *</label>
                      <select
                        value={selectedProduct}
                        onChange={(e) => setSelectedProduct(e.target.value)}
                        className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      >
                        <option value="">Seleccionar producto</option>
                        {products.map(product => (
                          <option key={product.id} value={product.id}>
                            {product.name} {product.sku && `(${product.sku})`}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">Sucursal *</label>
                      <select
                        value={selectedBranchLocal}
                        onChange={(e) => setSelectedBranchLocal(e.target.value)}
                        className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      >
                        <option value="">Seleccionar sucursal</option>
                        {branches.map(branch => (
                          <option key={branch.id} value={branch.id}>
                            {branch.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Nueva Cantidad *</label>
                      <input
                        type="number"
                        value={newQuantity}
                        onChange={(e) => setNewQuantity(e.target.value)}
                        placeholder="Ej: 50"
                        className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        min="0"
                        required
                      />
                      <p className="text-xs text-gray-500 mt-1">Cantidad total en stock (no el cambio)</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">Motivo del Ajuste</label>
                      <input
                        type="text"
                        value={adjustmentReason}
                        onChange={(e) => setAdjustmentReason(e.target.value)}
                        placeholder="Ej: Conteo físico, daño, etc."
                        className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={processing || !hasPermission('employee')}
                      className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {processing ? (
                        <span className="flex items-center">
                          <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                          Procesando...
                        </span>
                      ) : (
                        'Ajustar Stock'
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProduct('')
                        setNewQuantity('')
                        setAdjustmentReason('')
                      }}
                      className="border border-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Limpiar
                    </button>
                  </div>
                </form>

                {/* Stock por sucursales */}
                {selectedProduct && crossBranchStock.length > 0 && (
                  <div className="mt-6">
                    <h3 className="font-semibold mb-3">Stock en Otras Ferreterías</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {crossBranchStock.map((stock, index) => (
                        <div
                          key={stock.branches?.id || `branch-${index}`}
                          className={`border rounded p-3 ${stock.branches?.id === selectedBranchLocal ? 'bg-blue-50 border-blue-300' : 'bg-white'
                            }`}
                        >
                          <div className="font-medium flex items-center">
                            {stock.branches?.name || 'Ferretería'}
                            {stock.branches?.id === selectedBranchLocal && (
                              <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Actual</span>
                            )}
                          </div>
                          <div className={`text-lg font-bold ${stock.qty > 10 ? 'text-green-600' :
                              stock.qty > 0 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                            {stock.qty} unidades
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: Historial */}
            {activeTab === 'history' && (
              <div>
                <h2 className="text-xl font-bold mb-4">Historial de Movimientos</h2>

                {!selectedProduct || !selectedBranchLocal ? (
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <p className="text-gray-500">Selecciona un producto y sucursal en la pestaña "Ajuste Manual" para ver el historial</p>
                  </div>
                ) : stockHistory.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="p-2 text-left">Fecha</th>
                          <th className="p-2 text-left">Tipo</th>
                          <th className="p-2 text-left">Cantidad</th>
                          <th className="p-2 text-left">Stock Anterior</th>
                          <th className="p-2 text-left">Stock Nuevo</th>
                          <th className="p-2 text-left">Notas</th>
                          <th className="p-2 text-left">Usuario</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stockHistory.map((movement, index) => (
                          <tr key={movement.id || `movement-${index}`} className="border-b hover:bg-gray-50">
                            <td className="p-2">{new Date(movement.created_at).toLocaleDateString()}</td>
                            <td className="p-2">
                              <span className={`px-2 py-1 rounded text-xs ${movement.movement_type === 'sale' ? 'bg-red-100 text-red-800' :
                                  movement.movement_type === 'purchase' ? 'bg-green-100 text-green-800' :
                                    movement.movement_type === 'adjustment' ? 'bg-blue-100 text-blue-800' :
                                      'bg-gray-100 text-gray-800'
                                }`}>
                                {movement.movement_type}
                              </span>
                            </td>
                            <td className={`p-2 font-semibold ${movement.quantity > 0 ? 'text-green-600' : 'text-red-600'
                              }`}>
                              {movement.quantity > 0 ? '+' : ''}{movement.quantity}
                            </td>
                            <td className="p-2">{movement.previous_stock}</td>
                            <td className="p-2 font-semibold">{movement.new_stock}</td>
                            <td className="p-2 text-xs max-w-xs truncate">{movement.notes}</td>
                            <td className="p-2 text-xs text-gray-500">
                              {movement.created_by ? 'Sistema' : 'Usuario'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4 bg-gray-50 rounded">
                    No hay historial de movimientos para este producto
                  </p>
                )}
              </div>
            )}

            {/* TAB 4: Alertas */}
            {activeTab === 'alerts' && (
              <div>
                <h2 className="text-xl font-bold mb-4">Productos con Stock Bajo</h2>

                {lowStockAlerts.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <div className="text-5xl mb-4">✅</div>
                    <p className="text-gray-500">¡Excelente! No hay productos con stock bajo</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {lowStockAlerts.map((alert, index) => (
                      <div
                        key={`${alert.product_id}-${alert.branch_name}-${index}`}
                        className={`flex justify-between items-center p-4 rounded-lg border ${alert.current_stock === 0
                            ? 'bg-red-50 border-red-200'
                            : 'bg-yellow-50 border-yellow-200'
                          }`}
                      >
                        <div>
                          <p className="font-semibold">{alert.product_name}</p>
                          <p className="text-sm text-gray-600">{alert.branch_name}</p>
                        </div>
                        <div className="text-right">
                          <p className={`text-2xl font-bold ${alert.current_stock === 0 ? 'text-red-600' : 'text-yellow-600'
                            }`}>
                            {alert.current_stock}
                          </p>
                          <p className="text-xs text-gray-500">unidades</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 🆕 Modal de Confirmación */}
        {showConfirmModal && pendingAdjustment && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-xl font-bold mb-4">⚠️ Confirmar Ajuste Grande</h3>
              <div className="mb-4 space-y-2">
                <p className="text-gray-700">
                  Estás a punto de hacer un ajuste significativo:
                </p>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-sm">
                    <span className="font-semibold">Stock actual:</span> {pendingAdjustment.currentStock} unidades
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold">Nuevo stock:</span> {pendingAdjustment.newQuantity} unidades
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold">Diferencia:</span>
                    <span className={pendingAdjustment.newQuantity > pendingAdjustment.currentStock ? 'text-green-600' : 'text-red-600'}>
                      {' '}{pendingAdjustment.newQuantity > pendingAdjustment.currentStock ? '+' : ''}
                      {pendingAdjustment.newQuantity - pendingAdjustment.currentStock} unidades
                    </span>
                  </p>
                </div>
                <p className="text-sm text-gray-600">
                  ¿Estás seguro de que deseas continuar?
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={confirmAdjustment}
                  disabled={processing}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {processing ? 'Procesando...' : 'Confirmar'}
                </button>
                <button
                  onClick={() => {
                    setShowConfirmModal(false)
                    setPendingAdjustment(null)
                  }}
                  disabled={processing}
                  className="flex-1 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}