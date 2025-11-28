// src/components/ProductCard.tsx - CARD CON VISTA RÁPIDA ⚡
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Product } from '../types'
import { useAppContext } from '../contexts/AppContext'
import { useWishlist } from '../hooks/useWishlist'
import { LoadingButton } from './LoadingButton'

interface ProductCardProps {
  product: Product
  onAddToCart: (product: Product, qty: number) => void
  onQuickView?: () => void
  disabled?: boolean
}

export function ProductCard({ product, onAddToCart, onQuickView, disabled = false }: ProductCardProps) {
  const { selectedBranch, cart } = useAppContext()
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist()
  const [quantity, setQuantity] = useState(1)
  const [showQuantitySelector, setShowQuantitySelector] = useState(false)
  const [isAdding, setIsAdding] = useState(false)

  const isOutOfStock = product.availableQty <= 0
  const isLowStock = product.availableQty > 0 && product.availableQty <= 5
  const inWishlist = isInWishlist(product.id)

  const existingCartItem = cart.find(item => item.product.id === product.id)
  const cartQuantity = existingCartItem ? existingCartItem.qty : 0
  const remainingStock = product.availableQty - cartQuantity

  const handleWishlistToggle = async () => {
    if (inWishlist) {
      await removeFromWishlist(product.id)
    } else {
      await addToWishlist(product)
    }
  }

  const handleAddToCart = async () => {
    if (remainingStock <= 0) return
    setIsAdding(true)
    try {
      await onAddToCart(product, quantity)
      setQuantity(1)
      setShowQuantitySelector(false)
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <div className="group bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 border border-gray-200 overflow-hidden relative">
      {/* Badges */}
      <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
        {selectedBranch && isLowStock && (
          <span className="bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
            ¡Solo {product.availableQty}!
          </span>
        )}
        {product.price !== product.currentPrice && (
          <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
            -{Math.round(((product.price - product.currentPrice) / product.price) * 100)}%
          </span>
        )}
      </div>

      {/* Botón Wishlist */}
      <button
        onClick={handleWishlistToggle}
        className="absolute top-2 right-2 z-10 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:scale-110 transition-transform"
        title={inWishlist ? 'Quitar de favoritos' : 'Agregar a favoritos'}
      >
        <svg 
          className={`w-5 h-5 transition-colors ${
            inWishlist ? 'fill-red-500 text-red-500' : 'text-gray-400 hover:text-red-500'
          }`} 
          fill={inWishlist ? 'currentColor' : 'none'}
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" 
          />
        </svg>
      </button>

      {/* Imagen con overlay de Vista Rápida */}
      <div className="relative h-40 sm:h-48 bg-gray-100 overflow-hidden">
        <Link to={`/producto/${product.id}`}>
          {product.images && product.images.length > 0 ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-6xl">📦</span>
            </div>
          )}
        </Link>

        {/* Overlay de Vista Rápida - Aparece al hacer hover */}
        {onQuickView && (
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <button
              onClick={(e) => {
                e.preventDefault()
                onQuickView()
              }}
              className="bg-white text-gray-900 px-4 py-2 rounded-lg font-semibold flex items-center gap-2 hover:bg-gray-100 transition-colors transform scale-90 group-hover:scale-100"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <span className="hidden sm:inline">Vista Rápida</span>
            </button>
          </div>
        )}

        {/* Overlay de Sin Stock */}
        {selectedBranch && isOutOfStock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-red-500 text-white font-bold px-3 py-1 rounded-lg">
              Sin Stock
            </span>
          </div>
        )}
      </div>

      {/* Información del producto */}
      <div className="p-3 sm:p-4">
        {/* Categoría */}
        <p className="text-xs text-gray-500 mb-1 truncate">{product.category}</p>

        {/* Nombre del producto */}
        <Link to={`/producto/${product.id}`}>
          <h3 className="font-semibold text-sm sm:text-base text-gray-900 mb-2 line-clamp-2 hover:text-blue-600 transition-colors min-h-[2.5rem]">
            {product.name}
          </h3>
        </Link>

        {/* Stock */}
        {selectedBranch && (
          <div className="mb-2">
            <p className={`text-xs font-medium ${
              isOutOfStock ? 'text-red-600' :
              isLowStock ? 'text-orange-600' :
              'text-green-600'
            }`}>
              {isOutOfStock ? '❌ Sin stock' : `✓ ${product.availableQty} disponibles`}
            </p>
            {cartQuantity > 0 && (
              <p className="text-xs text-gray-500 mt-1">
                {cartQuantity} en carrito
              </p>
            )}
          </div>
        )}

        {/* Precio */}
        <div className="mb-3">
          {selectedBranch ? (
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-lg sm:text-xl font-bold text-blue-600">
                  S/. {product.currentPrice.toFixed(2)}
                </span>
                {product.price !== product.currentPrice && (
                  <span className="text-sm text-gray-500 line-through">
                    S/. {product.price.toFixed(2)}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="text-sm text-orange-600 font-medium">
              Selecciona sucursal
            </div>
          )}
        </div>

        {/* Selector de cantidad */}
        {showQuantitySelector && !isOutOfStock && selectedBranch && (
          <div className="mb-2 flex items-center justify-between border-2 border-blue-500 rounded-lg p-1">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="px-2 py-1 hover:bg-gray-100 rounded transition-colors"
            >
              −
            </button>
            <span className="font-semibold text-sm">{quantity}</span>
            <button
              onClick={() => setQuantity(Math.min(remainingStock, quantity + 1))}
              className="px-2 py-1 hover:bg-gray-100 rounded transition-colors"
              disabled={quantity >= remainingStock}
            >
              +
            </button>
          </div>
        )}

        {/* Botones de acción */}
        <div className="space-y-2">
          {showQuantitySelector ? (
            <div className="flex gap-2">
              <button
                onClick={() => setShowQuantitySelector(false)}
                className="flex-1 border-2 border-gray-300 text-gray-700 px-3 py-2 rounded-lg font-medium text-sm hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleAddToCart}
                disabled={remainingStock === 0}
                className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-lg font-medium text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Agregar
              </button>
            </div>
          ) : (
            <>
              <LoadingButton
                onClick={handleAddToCart}
                disabled={disabled || isOutOfStock || !selectedBranch}
                loading={isAdding}
                variant="primary"
                fullWidth
                size="md"
              >
                {!selectedBranch ? '📍 Elige Sucursal' : isOutOfStock ? '❌ Sin Stock' : '🛒 Al Carrito'}
              </LoadingButton>

              <Link
                to={`/producto/${product.id}`}
                className="block w-full border-2 border-gray-300 text-gray-700 py-2 rounded-lg font-medium text-sm text-center hover:bg-gray-50 transition-colors"
              >
                Ver Detalles
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}