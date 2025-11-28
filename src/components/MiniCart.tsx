// src/components/MiniCart.tsx - MINI CARRITO FLOTANTE CORREGIDO ✨
import { Link } from 'react-router-dom'
import { useAppContext } from '../contexts/AppContext'
import { useState, useRef, useEffect } from 'react'

export function MiniCart() {
  const { cart, removeFromCart } = useAppContext()
  const [isOpen, setIsOpen] = useState(false)
  const timeoutRef = useRef<number | undefined>(undefined)
  const containerRef = useRef<HTMLDivElement>(null)

  const calculateSubtotal = (): number => {
    if (cart.length === 0) return 0
    return cart.reduce((total, item) => total + (item.product.currentPrice * item.qty), 0)
  }

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current)
    }
    setIsOpen(true)
  }

  const handleMouseLeave = () => {
    timeoutRef.current = window.setTimeout(() => {
      setIsOpen(false)
    }, 200)
  }

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  // Mostrar últimos 3 productos
  const displayItems = cart.slice(-3).reverse()

  return (
    <div 
      ref={containerRef}
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Ícono del Carrito */}
      <Link 
        to="/carrito" 
        className="relative text-gray-700 hover:text-blue-600 transition-colors"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
        {cart.length > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold animate-pulse">
            {cart.length}
          </span>
        )}
      </Link>

      {/* Mini Carrito Flotante */}
      {isOpen && (
        <div 
          className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-2xl border border-gray-200 z-50"
          style={{
            animation: 'fadeInDown 0.2s ease-out'
          }}
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50 rounded-t-lg">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                🛒 Carrito de Compras
              </h3>
              <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full font-semibold">
                {cart.length} {cart.length === 1 ? 'item' : 'items'}
              </span>
            </div>
          </div>

          {cart.length === 0 ? (
            /* Carrito Vacío */
            <div className="p-8 text-center">
              <div className="text-6xl mb-3">🛒</div>
              <p className="text-gray-600 font-medium mb-2">Tu carrito está vacío</p>
              <p className="text-sm text-gray-500">Agrega productos para comenzar</p>
            </div>
          ) : (
            <>
              {/* Lista de Productos */}
              <div className="max-h-80 overflow-y-auto">
                <div className="p-4 space-y-3">
                  {displayItems.map((item) => (
                    <div 
                      key={item.product.id} 
                      className="flex gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors group"
                    >
                      {/* Imagen */}
                      <div className="flex-shrink-0 w-16 h-16 bg-gray-100 rounded-lg overflow-hidden">
                        {item.product.images && item.product.images.length > 0 ? (
                          <img 
                            src={item.product.images[0]} 
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-2xl">
                            📦
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-gray-900 truncate">
                          {item.product.name}
                        </h4>
                        <p className="text-xs text-gray-500 mt-1">
                          Cantidad: {item.qty}
                        </p>
                        <p className="text-sm font-bold text-green-600 mt-1">
                          S/. {(item.product.currentPrice * item.qty).toFixed(2)}
                        </p>
                      </div>

                      {/* Botón Eliminar */}
                      <button
                        onClick={(e) => {
                          e.preventDefault()
                          removeFromCart(item.product.id)
                        }}
                        className="flex-shrink-0 text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all"
                        title="Eliminar"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  ))}

                  {/* Indicador de más items */}
                  {cart.length > 3 && (
                    <div className="text-center pt-2 border-t">
                      <Link 
                        to="/carrito"
                        className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                      >
                        + {cart.length - 3} productos más
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer con Subtotal y Botones */}
              <div className="border-t border-gray-200 p-4 bg-gray-50 rounded-b-lg">
                {/* Subtotal */}
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-200">
                  <span className="text-gray-700 font-medium">Subtotal:</span>
                  <span className="text-xl font-bold text-gray-900">
                    S/. {calculateSubtotal().toFixed(2)}
                  </span>
                </div>

                {/* Nota de IGV */}
                <p className="text-xs text-gray-500 mb-3 text-center">
                  + IGV (18%) se calcula en el checkout
                </p>

                {/* Botones */}
                <div className="space-y-2">
                  <Link
                    to="/carrito"
                    className="block w-full bg-white border-2 border-blue-600 text-blue-600 text-center py-2.5 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
                  >
                    Ver Carrito Completo
                  </Link>
                  <Link
                    to="/checkout"
                    className="block w-full bg-blue-600 text-white text-center py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                  >
                    💳 Ir al Checkout
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Estilos de animación */}
      <style>{`
        @keyframes fadeInDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}