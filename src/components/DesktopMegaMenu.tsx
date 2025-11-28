// src/components/DesktopMegaMenu.tsx - CON DELAY PARA ESTABILIDAD ✅
import { useState, useRef } from 'react'
import { Product } from '../types'
import { Link } from 'react-router-dom'

interface Category {
  id: string
  name: string
  slug?: string
}

interface DesktopMegaMenuProps {
  categories: Category[]
  products: Product[]
  onCategorySelect: (category: string) => void
}

export function DesktopMegaMenu({ 
  categories, 
  products, 
  onCategorySelect 
}: DesktopMegaMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null)
  const leaveTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const getProductsByCategory = (category: string) => {
    return products.filter(p => p.category === category).slice(0, 9)
  }

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, string> = {
      'Herramientas': '🔨',
      'Pinturas': '🎨',
      'Eléctricos': '⚡',
      'Construcción': '🏗️',
      'Plomería': '🚰',
      'Ferretería': '🔧',
      'Jardín': '🌱',
      'Seguridad': '🔒',
      'Iluminación': '💡',
      'Adhesivos': '🧴'
    }
    return icons[category] || '📦'
  }

  const handleMouseEnterCategory = (category: string) => {
    // Cancelar cualquier timeout pendiente
    if (leaveTimeoutRef.current) {
      clearTimeout(leaveTimeoutRef.current)
      leaveTimeoutRef.current = null
    }
    setHoveredCategory(category)
  }

  const handleMouseLeaveContainer = () => {
    // Agregar delay antes de cerrar
    leaveTimeoutRef.current = setTimeout(() => {
      setHoveredCategory(null)
    }, 150) // 150ms de delay
  }

  const handleMouseEnterSubmenu = () => {
    // Cancelar el cierre si volvemos a entrar
    if (leaveTimeoutRef.current) {
      clearTimeout(leaveTimeoutRef.current)
      leaveTimeoutRef.current = null
    }
  }

  return (
    <div 
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => {
        setIsOpen(false)
        setHoveredCategory(null)
        if (leaveTimeoutRef.current) {
          clearTimeout(leaveTimeoutRef.current)
          leaveTimeoutRef.current = null
        }
      }}
    >
      {/* Botón Principal */}
      <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        <span className="font-semibold">Categorías</span>
        <svg 
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Puente invisible entre botón y menú */}
      {isOpen && (
        <div className="absolute left-0 top-full w-full h-2 z-40" />
      )}

      {/* Contenedor Principal */}
      {isOpen && (
        <div className="absolute left-0 top-full mt-0 z-50 flex">
          {/* Menú de Categorías */}
          <div 
            className="w-64 bg-white rounded-lg shadow-2xl border border-gray-200 animate-fadeIn"
            onMouseLeave={handleMouseLeaveContainer}
          >
            {categories.map((category) => (
              <div
                key={category.id}
                onMouseEnter={() => handleMouseEnterCategory(category.name)}
              >
                {/* Botón de categoría */}
                <button
                  onClick={() => {
                    onCategorySelect(category.name)
                    setIsOpen(false)
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors flex items-center justify-between group border-b border-gray-100 last:border-b-0"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{getCategoryIcon(category.name)}</span>
                    <span className="font-medium text-gray-700 group-hover:text-blue-600 transition-colors">
                      {category.name}
                    </span>
                  </div>
                  <svg 
                    className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors flex-shrink-0" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            ))}
          </div>

          {/* Sub-menú de Productos */}
          {hoveredCategory && getProductsByCategory(hoveredCategory).length > 0 && (
            <div 
              className="ml-1 w-[600px] bg-white rounded-lg shadow-2xl border border-gray-200"
              style={{
                maxHeight: '550px',
                display: 'flex',
                flexDirection: 'column'
              }}
              onMouseEnter={handleMouseEnterSubmenu}
              onMouseLeave={handleMouseLeaveContainer}
            >
              {/* Header - FIJO */}
              <div className="flex-shrink-0 px-6 pt-6 pb-3 border-b bg-white">
                <h3 className="font-bold text-xl text-gray-800 flex items-center space-x-2">
                  <span className="text-3xl">{getCategoryIcon(hoveredCategory)}</span>
                  <span>{hoveredCategory}</span>
                </h3>
              </div>

              {/* Grid de Productos con Scroll - FLEXIBLE */}
              <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-4">
                <div className="grid grid-cols-3 gap-4">
                  {getProductsByCategory(hoveredCategory).map(product => (
                    <Link
                      key={product.id}
                      to={`/producto/${product.id}`}
                      onClick={() => setIsOpen(false)}
                      className="group border rounded-lg p-3 hover:shadow-xl hover:border-blue-500 transition-all cursor-pointer bg-white"
                    >
                      {/* Imagen */}
                      <div className="relative h-28 bg-gray-100 rounded flex items-center justify-center mb-2 overflow-hidden">
                        {product.images?.[0] ? (
                          <img 
                            src={product.images[0]} 
                            alt={product.name} 
                            className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-300" 
                          />
                        ) : (
                          <span className="text-4xl">📦</span>
                        )}
                        
                        {/* Badge de stock bajo */}
                        {product.availableQty <= 5 && product.availableQty > 0 && (
                          <div className="absolute top-2 right-2 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                            🔥 ¡{product.availableQty}!
                          </div>
                        )}
                        
                        {/* Badge sin stock */}
                        {product.availableQty === 0 && (
                          <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
                            <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                              Sin Stock
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Info del producto */}
                      <p className="text-sm font-medium text-gray-800 line-clamp-2 mb-2 group-hover:text-blue-600 transition-colors min-h-[40px]">
                        {product.name}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <p className="text-base font-bold text-green-600">
                          S/. {product.currentPrice.toFixed(2)}
                        </p>
                        {product.availableQty > 5 && (
                          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                            {product.availableQty}
                          </span>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Footer con botón - FIJO ABAJO */}
              <div className="flex-shrink-0 px-6 pb-6 pt-4 border-t bg-white">
                <button
                  onClick={() => {
                    if (hoveredCategory) {
                      onCategorySelect(hoveredCategory)
                      setIsOpen(false)
                    }
                  }}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-lg hover:from-blue-700 hover:to-blue-800 font-semibold transition-all transform hover:scale-[1.02] flex items-center justify-center space-x-2 shadow-md"
                >
                  <span>Explorar toda la categoría</span>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}