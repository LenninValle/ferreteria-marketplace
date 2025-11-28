// src/pages/Products.tsx - VERSIÓN CORREGIDA SIN PRICEFILTER ✅
import { useState, useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAppContext } from '../contexts/AppContext'
import { useProducts } from '../hooks/useProducts'
import { ProductCard } from '../components/ProductCard'
import { Product } from '../types'
import { useWishlist } from '../hooks/useWishlist'
import { useToast } from '../contexts/ToastContext'
import { QuickViewModal } from '../components/QuickViewModal'
import { ProductFiltersSidebar } from '../components/ProductFiltersSidebar'
import { X } from 'lucide-react'

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)
    return () => clearTimeout(handler)
  }, [value, delay])

  return debouncedValue
}

function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-md border overflow-hidden animate-pulse">
      <div className="h-40 sm:h-48 bg-gray-200"></div>
      <div className="p-3 sm:p-4">
        <div className="h-6 bg-gray-200 rounded mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-3/4 mb-3"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2 mb-3"></div>
        <div className="flex justify-between items-center mb-3">
          <div className="h-8 bg-gray-200 rounded w-20"></div>
          <div className="h-6 bg-gray-200 rounded w-16"></div>
        </div>
        <div className="space-y-2">
          <div className="h-10 bg-gray-200 rounded"></div>
          <div className="h-10 bg-gray-200 rounded"></div>
        </div>
      </div>
    </div>
  )
}

type StockFilter = 'all' | 'in-stock' | 'out-of-stock'

export default function Products() {
  const { addToCart, selectedBranch, cart, supabase } = useAppContext()
  const { error: showError } = useToast()
  const { wishlistCount } = useWishlist()

  const [searchParams] = useSearchParams()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedSubcategory, setSelectedSubcategory] = useState('')
  const [sortBy, setSortBy] = useState<'name' | 'price-asc' | 'price-desc' | 'stock'>('name')
  const [priceRange, setPriceRange] = useState({ min: 0, max: 10000 })

  // Filtros del sidebar
  const [stockFilter, setStockFilter] = useState<StockFilter>('all')
  const [showOnSale, setShowOnSale] = useState(false)

  // Paginación
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(20)

  // Vista
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    const saved = localStorage.getItem('products_view_mode')
    return (saved as 'grid' | 'list') || 'grid'
  })

  // Quick View
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null)
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false)

  const [subcategories, setSubcategories] = useState<any[]>([])
  const [filteredSubcategories, setFilteredSubcategories] = useState<any[]>([])

  const debouncedSearchTerm = useDebounce(searchTerm, 300)
  const { products, loading, filteredProducts: baseFilteredProducts, categories } = useProducts(debouncedSearchTerm, selectedCategory)

  // Leer query params de la URL
  useEffect(() => {
    const query = searchParams.get('q')
    const category = searchParams.get('category')
    const subcategory = searchParams.get('subcategory')

    if (query) setSearchTerm(query)
    if (category) {
      setSelectedCategory(category)
    } else {
      setSelectedCategory('')
    }
    if (subcategory) {
      setSelectedSubcategory(subcategory)
    } else if (!category) {
      setSelectedSubcategory('')
    }
  }, [searchParams])

  useEffect(() => {
    localStorage.setItem('products_view_mode', viewMode)
  }, [viewMode])

  useEffect(() => {
    loadSubcategories()
  }, [])

  const loadSubcategories = async () => {
    try {
      const { data, error } = await supabase
        .from('subcategories')
        .select('*, categories(id, name)')
        .eq('is_active', true)
        .order('display_order')

      if (error) throw error
      setSubcategories(data || [])
    } catch (error) {
      console.error('Error loading subcategories:', error)
    }
  }

  useEffect(() => {
    if (selectedCategory) {
      const selectedCat = categories.find(c => c.name === selectedCategory || c.slug === selectedCategory)
      if (selectedCat) {
        const filtered = subcategories.filter(s => s.category_id === selectedCat.id)
        setFilteredSubcategories(filtered)
      } else {
        setFilteredSubcategories([])
      }
    } else {
      setFilteredSubcategories([])
      setSelectedSubcategory('')
    }
  }, [selectedCategory, categories, subcategories])

  const priceMinMax = useMemo(() => {
    if (products.length === 0) return { min: 0, max: 10000 }
    const prices = products.map(p => p.currentPrice)
    return {
      min: Math.floor(Math.min(...prices)),
      max: Math.ceil(Math.max(...prices))
    }
  }, [products])

  useEffect(() => {
    setPriceRange(priceMinMax)
  }, [priceMinMax])

  const sortedAndFilteredProducts = useMemo(() => {
    let filtered = baseFilteredProducts.filter(
      p => p.currentPrice >= priceRange.min && p.currentPrice <= priceRange.max
    )

    if (selectedSubcategory) {
      filtered = filtered.filter(p => p.subcategory_id === selectedSubcategory)
    }

    if (stockFilter === 'in-stock') {
      filtered = filtered.filter(p => p.availableQty > 0)
    } else if (stockFilter === 'out-of-stock') {
      filtered = filtered.filter(p => p.availableQty === 0)
    }

    if (showOnSale) {
      filtered = filtered.filter(p => p.currentPrice < p.price)
    }

    switch (sortBy) {
      case 'price-asc':
        return filtered.sort((a, b) => a.currentPrice - b.currentPrice)
      case 'price-desc':
        return filtered.sort((a, b) => b.currentPrice - a.currentPrice)
      case 'stock':
        return filtered.sort((a, b) => b.availableQty - a.availableQty)
      case 'name':
      default:
        return filtered.sort((a, b) => a.name.localeCompare(b.name))
    }
  }, [baseFilteredProducts, sortBy, priceRange, selectedSubcategory, stockFilter, showOnSale])

  const totalPages = Math.ceil(sortedAndFilteredProducts.length / itemsPerPage)
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    const end = start + itemsPerPage
    return sortedAndFilteredProducts.slice(start, end)
  }, [sortedAndFilteredProducts, currentPage, itemsPerPage])

  useEffect(() => {
    setCurrentPage(1)
  }, [sortedAndFilteredProducts.length])

  const handleAddToCart = async (product: Product, qty: number) => {
    if (!selectedBranch) {
      showError('Por favor selecciona una sucursal primero')
      return
    }

    const existingItem = cart.find(item => item.product.id === product.id)
    const currentCartQty = existingItem ? existingItem.qty : 0
    const remainingQty = product.availableQty - currentCartQty

    if (remainingQty <= 0) {
      showError('No hay suficiente stock disponible')
      return
    }

    if (qty > remainingQty) {
      showError(`Solo quedan ${remainingQty} unidades disponibles`)
      return
    }

    try {
      await addToCart(product, qty)
    } catch (error) {
      showError('Error al agregar al carrito')
    }
  }

  const handleQuickView = (product: Product) => {
    setQuickViewProduct(product)
    setIsQuickViewOpen(true)
  }

  const handleCloseQuickView = () => {
    setIsQuickViewOpen(false)
    setTimeout(() => setQuickViewProduct(null), 300)
  }

  const clearAllFilters = () => {
    setSelectedSubcategory('')
    setPriceRange(priceMinMax)
    setStockFilter('all')
    setShowOnSale(false)
  }

  // Contador de filtros activos (solo sidebar)
  const activeFiltersCount =
    (selectedSubcategory ? 1 : 0) +
    (stockFilter !== 'all' ? 1 : 0) +
    (showOnSale ? 1 : 0)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Contenedor principal CON SIDEBAR */}
      <div className="flex max-w-screen-2xl mx-auto">
        {/* 🎨 SIDEBAR - SUBCATEGORÍAS, STOCK Y OFERTAS */}
        <ProductFiltersSidebar
          subcategories={filteredSubcategories}
          selectedSubcategory={selectedSubcategory}
          onSubcategoryChange={setSelectedSubcategory}
          stockFilter={stockFilter}
          onStockFilterChange={setStockFilter}
          showOnSale={showOnSale}
          onShowOnSaleChange={setShowOnSale}
          activeFiltersCount={activeFiltersCount}
          onClearAllFilters={clearAllFilters}
        />

        {/* 📦 ÁREA DE PRODUCTOS */}
        <div className="flex-1 p-4 lg:p-6">
          {/* Tags de filtros activos */}
          {activeFiltersCount > 0 && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-gray-700">Filtros activos:</span>

              {selectedSubcategory && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
                  {filteredSubcategories.find(s => s.id === selectedSubcategory)?.name}
                  <button
                    onClick={() => setSelectedSubcategory('')}
                    className="hover:text-purple-900"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )}

              {stockFilter !== 'all' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-100 text-orange-800 rounded-full text-sm font-medium">
                  {stockFilter === 'in-stock' ? '✓ En stock' : '✗ Sin stock'}
                  <button
                    onClick={() => setStockFilter('all')}
                    className="hover:text-orange-900"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )}

              {showOnSale && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-100 text-red-800 rounded-full text-sm font-medium">
                  🏷️ En oferta
                  <button
                    onClick={() => setShowOnSale(false)}
                    className="hover:text-red-900"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )}

              <button
                onClick={clearAllFilters}
                className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center gap-1"
              >
                <X className="w-4 h-4" />
                Limpiar filtros
              </button>
            </div>
          )}

          {/* Header con controles */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {selectedCategory || 'Todos los Productos'}
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                {loading ? 'Cargando...' : `${sortedAndFilteredProducts.length} productos encontrados`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {wishlistCount > 0 && (
                <Link
                  to="/account"
                  className="flex items-center gap-2 px-3 py-2 border-2 border-red-200 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                >
                  <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                  <span className="font-semibold text-sm text-red-700">{wishlistCount}</span>
                </Link>
              )}

              <div className="flex border rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-2 transition-colors ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-3 py-2 transition-colors ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="border rounded-lg px-3 py-2 text-sm bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="name">Nombre A-Z</option>
                <option value="price-asc">💰 Menor precio</option>
                <option value="price-desc">💰 Mayor precio</option>
                <option value="stock">📦 Mayor stock</option>
              </select>
            </div>
          </div>

          {/* Grid de productos */}
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : paginatedProducts.length > 0 ? (
            <>
              <div className={
                viewMode === 'grid'
                  ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4"
                  : "space-y-4"
              }>
                {paginatedProducts.map(product => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={(p, qty) => handleAddToCart(p, qty)}
                    onQuickView={() => handleQuickView(product)}
                    disabled={!selectedBranch}
                  />
                ))}
              </div>

              {/* Paginación */}
              {totalPages > 1 && (
                <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-sm text-gray-600">
                    Página <strong>{currentPage}</strong> de <strong>{totalPages}</strong>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="px-4 py-2 rounded-lg border font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      ‹ Anterior
                    </button>

                    <div className="flex gap-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
                        if (
                          page === 1 ||
                          page === totalPages ||
                          (page >= currentPage - 2 && page <= currentPage + 2)
                        ) {
                          return (
                            <button
                              key={page}
                              onClick={() => setCurrentPage(page)}
                              className={`w-10 h-10 rounded-lg font-medium ${currentPage === page
                                ? 'bg-blue-600 text-white'
                                : 'border hover:bg-gray-50'
                                }`}
                            >
                              {page}
                            </button>
                          )
                        } else if (page === currentPage - 3 || page === currentPage + 3) {
                          return <span key={page} className="w-10 h-10 flex items-center justify-center">...</span>
                        }
                        return null
                      })}
                    </div>

                    <button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 rounded-lg border font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Siguiente ›
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-xl text-gray-500 mb-2">No se encontraron productos</p>
              <p className="text-base text-gray-400 mb-4">
                Intenta ajustar los filtros
              </p>
              {activeFiltersCount > 0 && (
                <button
                  onClick={clearAllFilters}
                  className="mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <QuickViewModal
        product={quickViewProduct}
        isOpen={isQuickViewOpen}
        onClose={handleCloseQuickView}
        onAddToCart={handleAddToCart}
      />
    </div>
  )
}