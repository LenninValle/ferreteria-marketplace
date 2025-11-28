// src/components/RecentlyViewed.tsx - PRODUCTOS VISTOS RECIENTEMENTE
import { Link } from 'react-router-dom'
import { useRecentlyViewed } from '../hooks/useRecentlyViewed'
import { useState } from 'react'
import { Product } from '../types'

interface ViewedProduct {
  product: Product
  viewedAt: string
}

interface RecentlyViewedProps {
  limit?: number
  title?: string
  showClearButton?: boolean
}

export function RecentlyViewed({ 
  limit = 8, 
  title = '👁️ Vistos Recientemente',
  showClearButton = true 
}: RecentlyViewedProps) {
  const { getRecent, clearHistory, count, removeView } = useRecentlyViewed()
  const [showConfirm, setShowConfirm] = useState(false)
  
  const recentProducts = getRecent(limit)

  if (recentProducts.length === 0) return null

  const handleClear = () => {
    if (showConfirm) {
      clearHistory()
      setShowConfirm(false)
    } else {
      setShowConfirm(true)
      setTimeout(() => setShowConfirm(false), 3000)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          {title}
          <span className="text-gray-500 text-lg ml-2">({count})</span>
        </h2>
        
        {showClearButton && (
          <button
            onClick={handleClear}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
              showConfirm
                ? 'bg-red-500 text-white hover:bg-red-600'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {showConfirm ? '✓ Confirmar Limpiar' : '🗑️ Limpiar Historial'}
          </button>
        )}
      </div>

      {/* Grid de productos */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {recentProducts.map((item: ViewedProduct) => (
          <div 
            key={item.product.id}
            className="group relative bg-white border-2 border-gray-200 rounded-lg overflow-hidden hover:border-blue-500 hover:shadow-lg transition-all"
          >
            {/* Botón remover */}
            <button
              onClick={(e) => {
                e.preventDefault()
                removeView(item.product.id)
              }}
              className="absolute top-2 right-2 z-10 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
              title="Remover del historial"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <Link to={`/producto/${item.product.id}`}>
              {/* Imagen */}
              <div className="aspect-square bg-gray-100 flex items-center justify-center overflow-hidden">
                {item.product.images?.[0] ? (
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                ) : (
                  <span className="text-4xl">📦</span>
                )}
              </div>

              {/* Info */}
              <div className="p-3">
                <h3 className="font-semibold text-sm text-gray-900 line-clamp-2 mb-2 min-h-[2.5rem]">
                  {item.product.name}
                </h3>
                
                <p className="text-lg font-bold text-blue-600">
                  S/. {item.product.currentPrice?.toFixed(2) || item.product.price.toFixed(2)}
                </p>

                {/* Tiempo desde vista */}
                <p className="text-xs text-gray-500 mt-1">
                  {formatTimeAgo(item.viewedAt)}
                </p>
              </div>
            </Link>
          </div>
        ))}
      </div>

      {/* Ver más */}
      {count > limit && (
        <div className="text-center mt-6">
          <Link
            to="/historial-vistas"
            className="inline-block px-6 py-2 border-2 border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
          >
            Ver todos ({count})
          </Link>
        </div>
      )}
    </div>
  )
}

// Función helper para formatear tiempo
function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (seconds < 60) return 'Hace un momento'
  if (seconds < 3600) return `Hace ${Math.floor(seconds / 60)} min`
  if (seconds < 86400) return `Hace ${Math.floor(seconds / 3600)} hrs`
  if (seconds < 604800) return `Hace ${Math.floor(seconds / 86400)} días`
  
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
}