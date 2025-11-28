// src/components/ProductFiltersSidebar.tsx - SOLO SUBCATEGORÍAS, STOCK Y OFERTAS
import { useState } from 'react'
import { X, ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react'

type StockFilter = 'all' | 'in-stock' | 'out-of-stock'

interface ProductFiltersSidebarProps {
  // Subcategorías
  subcategories: any[]
  selectedSubcategory: string
  onSubcategoryChange: (subcategory: string) => void
  
  // Filtro de stock
  stockFilter: StockFilter
  onStockFilterChange: (filter: StockFilter) => void
  
  // Filtro de ofertas
  showOnSale: boolean
  onShowOnSaleChange: (show: boolean) => void
  
  // Contador de filtros activos
  activeFiltersCount: number
  onClearAllFilters: () => void
}

export function ProductFiltersSidebar({
  subcategories,
  selectedSubcategory,
  onSubcategoryChange,
  stockFilter,
  onStockFilterChange,
  showOnSale,
  onShowOnSaleChange,
  activeFiltersCount,
  onClearAllFilters
}: ProductFiltersSidebarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [expandedSections, setExpandedSections] = useState<string[]>([
    'subcategories',
    'stock',
    'offers'
  ])

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev =>
      prev.includes(sectionId)
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    )
  }

  const FilterContent = () => (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 sticky top-0 bg-white z-10">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-5 h-5 text-gray-700" />
          <h2 className="text-lg font-semibold text-gray-900">Filtros</h2>
          {activeFiltersCount > 0 && (
            <span className="bg-blue-600 text-white text-xs font-medium px-2 py-0.5 rounded-full">
              {activeFiltersCount}
            </span>
          )}
        </div>
        {activeFiltersCount > 0 && (
          <button
            onClick={onClearAllFilters}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            Limpiar
          </button>
        )}
      </div>

      {/* Filtros */}
      <div className="flex-1 overflow-y-auto px-4 py-2">
        {/* SUBCATEGORÍAS */}
        {subcategories.length > 0 && (
          <div className="border-b border-gray-200 py-4">
            <button
              onClick={() => toggleSection('subcategories')}
              className="w-full flex items-center justify-between text-left mb-3"
            >
              <span className="font-semibold text-gray-900">Subcategorías</span>
              {expandedSections.includes('subcategories') ? (
                <ChevronUp className="w-5 h-5 text-gray-500" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-500" />
              )}
            </button>

            {expandedSections.includes('subcategories') && (
              <div className="space-y-2">
                {/* Opción "Todas" */}
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="radio"
                    name="subcategory"
                    checked={!selectedSubcategory}
                    onChange={() => onSubcategoryChange('')}
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700 group-hover:text-gray-900 flex-1 font-medium">
                    Todas las subcategorías
                  </span>
                </label>

                {subcategories.map((subcategory) => (
                  <label
                    key={subcategory.id}
                    className="flex items-center gap-2 cursor-pointer group"
                  >
                    <input
                      type="radio"
                      name="subcategory"
                      checked={selectedSubcategory === subcategory.id}
                      onChange={() => onSubcategoryChange(subcategory.id)}
                      className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900 flex-1">
                      {subcategory.icon && <span className="mr-1">{subcategory.icon}</span>}
                      {subcategory.name}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        {/* DISPONIBILIDAD / STOCK */}
        <div className="border-b border-gray-200 py-4">
          <button
            onClick={() => toggleSection('stock')}
            className="w-full flex items-center justify-between text-left mb-3"
          >
            <span className="font-semibold text-gray-900">Disponibilidad</span>
            {expandedSections.includes('stock') ? (
              <ChevronUp className="w-5 h-5 text-gray-500" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-500" />
            )}
          </button>

          {expandedSections.includes('stock') && (
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="radio"
                  name="stock"
                  checked={stockFilter === 'all'}
                  onChange={() => onStockFilterChange('all')}
                  className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 group-hover:text-gray-900">
                  Todos los productos
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="radio"
                  name="stock"
                  checked={stockFilter === 'in-stock'}
                  onChange={() => onStockFilterChange('in-stock')}
                  className="w-4 h-4 text-green-600 border-gray-300 focus:ring-green-500"
                />
                <span className="text-sm text-gray-700 group-hover:text-gray-900 flex items-center gap-1">
                  <span className="text-green-500">✓</span> Solo en stock
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="radio"
                  name="stock"
                  checked={stockFilter === 'out-of-stock'}
                  onChange={() => onStockFilterChange('out-of-stock')}
                  className="w-4 h-4 text-red-600 border-gray-300 focus:ring-red-500"
                />
                <span className="text-sm text-gray-700 group-hover:text-gray-900 flex items-center gap-1">
                  <span className="text-red-500">✗</span> Sin stock
                </span>
              </label>
            </div>
          )}
        </div>

        {/* OFERTAS */}
        <div className="py-4">
          <button
            onClick={() => toggleSection('offers')}
            className="w-full flex items-center justify-between text-left mb-3"
          >
            <span className="font-semibold text-gray-900">Ofertas</span>
            {expandedSections.includes('offers') ? (
              <ChevronUp className="w-5 h-5 text-gray-500" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-500" />
            )}
          </button>

          {expandedSections.includes('offers') && (
            <label className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={showOnSale}
                onChange={(e) => onShowOnSaleChange(e.target.checked)}
                className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
              />
              <span className="text-sm text-gray-700 group-hover:text-gray-900 flex items-center gap-1">
                🏷️ Solo productos en oferta
              </span>
            </label>
          )}
        </div>
      </div>

      {/* Footer Mobile - Botones */}
      <div className="lg:hidden border-t border-gray-200 p-4 bg-white sticky bottom-0">
        <div className="flex gap-3">
          <button
            onClick={onClearAllFilters}
            className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Limpiar
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Aplicar
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Botón flotante para móvil */}
      <button
        onClick={() => setIsOpen(true)}
        className="lg:hidden fixed bottom-20 right-6 z-40 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-all hover:scale-110"
      >
        <SlidersHorizontal className="w-6 h-6" />
        {activeFiltersCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
            {activeFiltersCount}
          </span>
        )}
      </button>

      {/* Sidebar Desktop */}
      <aside className="hidden lg:block w-64 bg-white border-r border-gray-200 h-[calc(100vh-200px)] sticky top-[140px] overflow-hidden">
        <FilterContent />
      </aside>

      {/* Drawer Mobile */}
      {isOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity"
            onClick={() => setIsOpen(false)}
          />

          <div className="lg:hidden fixed inset-y-0 left-0 w-full max-w-sm bg-white z-50 shadow-xl transform transition-transform">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 p-2 text-gray-500 hover:text-gray-700 z-10"
            >
              <X className="w-6 h-6" />
            </button>
            <FilterContent />
          </div>
        </>
      )}
    </>
  )
}