// src/components/QuickViewModal.tsx - MODAL DE VISTA RÁPIDA DE PRODUCTO
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Product } from '../types'
import { useAppContext } from '../contexts/AppContext'
import { useToast } from '../contexts/ToastContext'

interface QuickViewModalProps {
  product: Product | null
  isOpen: boolean
  onClose: () => void
  onAddToCart: (product: Product, quantity: number) => void
}

export function QuickViewModal({ product, isOpen, onClose, onAddToCart }: QuickViewModalProps) {
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const [stockByBranch, setStockByBranch] = useState<any[]>([])
  const { supabase, selectedBranch, cart } = useAppContext()
  const { error: showError } = useToast()

  // Reset cuando cambia el producto
  useEffect(() => {
    if (product) {
      setQuantity(1)
      setSelectedImage(0)
      loadStockByBranch(product.id)
    }
  }, [product?.id])

  // Cerrar con ESC
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) {
      document.addEventListener('keydown', handleEsc)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', handleEsc)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose])

  const loadStockByBranch = async (productId: string) => {
    try {
      const { data, error } = await supabase
        .from('stock')
        .select(`
          qty,
          price,
          branches (id, name, address)
        `)
        .eq('product_id', productId)

      if (!error && data) {
        setStockByBranch(data)
      }
    } catch (error) {
      console.error('Error loading stock:', error)
    }
  }

  const handleAddToCart = () => {
    if (!product) return

    if (!selectedBranch) {
      showError('Selecciona una sucursal primero')
      return
    }

    if (product.availableQty <= 0) {
      showError('Producto sin stock')
      return
    }

    const existingCartItem = cart.find(item => item.product.id === product.id)
    const currentCartQty = existingCartItem ? existingCartItem.qty : 0

    if (currentCartQty + quantity > product.availableQty) {
      showError(`No hay suficiente stock. Disponible: ${product.availableQty - currentCartQty}`)
      return
    }

    onAddToCart(product, quantity)
    onClose()
  }

  if (!isOpen || !product) return null

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-xl font-bold text-gray-900">Vista Rápida</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-full"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Contenido */}
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Galería de imágenes */}
            <div className="space-y-4">
              {/* Imagen principal */}
              <div className="bg-gray-50 rounded-xl overflow-hidden aspect-square border-2 border-gray-200">
                {product.images && product.images.length > 0 ? (
                  <img
                    src={product.images[selectedImage]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-9xl">📦</span>
                  </div>
                )}
              </div>

              {/* Miniaturas */}
              {product.images && product.images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${selectedImage === index
                        ? 'border-blue-600 ring-2 ring-blue-200'
                        : 'border-gray-200 hover:border-gray-400'
                        }`}
                    >
                      <img
                        src={image}
                        alt={`${product.name} ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Información del producto */}
            <div className="space-y-6">
              {/* Categoría y SKU */}
              <div>
                <span className="inline-block bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full font-semibold mb-3">
                  {product.category}
                </span>
                <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                  {product.name}
                </h1>
                {product.sku && (
                  <p className="text-sm text-gray-500">SKU: {product.sku}</p>
                )}
              </div>

              {/* Precio */}
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                <div className="flex items-baseline space-x-3">
                  <span className="text-4xl font-bold text-blue-600">
                    S/. {product.currentPrice.toFixed(2)}
                  </span>
                  {product.price !== product.currentPrice && (
                    <span className="text-xl text-gray-500 line-through">
                      S/. {product.price.toFixed(2)}
                    </span>
                  )}
                </div>
                {product.price !== product.currentPrice && (
                  <p className="text-sm text-green-600 font-semibold mt-2 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    ¡Ahorra S/. {(product.price - product.currentPrice).toFixed(2)}!
                  </p>
                )}
              </div>

              {/* Stock */}
              <div className="border-t border-b py-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-700 font-medium">Disponibilidad:</span>
                  <span className={`font-semibold flex items-center gap-2 ${product.availableQty > 10 ? 'text-green-600' :
                    product.availableQty > 0 ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                    {product.availableQty > 0 ? (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {product.availableQty} en stock
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Sin stock
                      </>
                    )}
                  </span>
                </div>

                {selectedBranch && (
                  <p className="text-sm text-gray-600 mt-2 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {selectedBranch.name}
                  </p>
                )}
              </div>

              {/* Descripción */}
              {product.description && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Descripción:
                  </h3>
                  <p className="text-gray-700 text-sm leading-relaxed">{product.description}</p>
                </div>
              )}

              {/* Selector de cantidad */}
              {product.availableQty > 0 && (
                <div className="bg-white border-2 border-gray-200 rounded-xl p-4">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Cantidad:
                  </label>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center border-2 border-gray-300 rounded-lg overflow-hidden">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="px-4 py-3 text-gray-600 hover:bg-gray-100 transition-colors font-bold"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(1, Math.min(product.availableQty, parseInt(e.target.value) || 1)))}
                        className="w-20 text-center py-3 border-l border-r border-gray-300 focus:outline-none font-semibold"
                        min="1"
                        max={product.availableQty}
                      />
                      <button
                        onClick={() => setQuantity(Math.min(product.availableQty, quantity + 1))}
                        className="px-4 py-3 text-gray-600 hover:bg-gray-100 transition-colors font-bold"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-sm text-gray-500">
                      Máx: {product.availableQty}
                    </span>
                  </div>
                </div>
              )}

              {/* Botones de acción */}
              <div className="space-y-3">
                <button
                  onClick={handleAddToCart}
                  disabled={product.availableQty === 0 || !selectedBranch}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 shadow-lg flex items-center justify-center gap-2"
                >
                  {product.availableQty === 0 ? (
                    <>
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      Sin Stock
                    </>
                  ) : (
                    <>
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      Agregar al Carrito
                    </>
                  )}
                </button>

                <Link
                  to={`/producto/${product.id}`}
                  onClick={onClose}
                  className="w-full border-2 border-blue-600 text-blue-600 py-4 rounded-xl font-semibold text-lg hover:bg-blue-50 transition-all flex items-center justify-center gap-2"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  Ver Detalles Completos
                </Link>

                {!selectedBranch && (
                  <p className="text-sm text-yellow-700 bg-yellow-50 p-3 rounded-lg text-center flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    Selecciona una sucursal para comprar
                  </p>
                )}
              </div>

              {/* Stock por sucursal (compacto) */}
              {stockByBranch.length > 0 && (
                <div className="border-t pt-4">
                  <details className="group">
                    <summary className="cursor-pointer text-sm font-semibold text-gray-700 hover:text-blue-600 transition-colors flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        Ver disponibilidad en otras sucursales
                      </span>
                      <svg className="w-5 h-5 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </summary>
                    <div className="mt-3 space-y-2 max-h-60 overflow-y-auto">
                      {stockByBranch.map((stock: any, index: number) => (
                        <div
                          key={index}
                          className={`text-xs p-3 rounded-lg border ${selectedBranch?.id === stock.branches?.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 bg-gray-50'
                            }`}
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <p className="font-semibold text-gray-900">{stock.branches?.name}</p>
                              <p className="text-gray-600 mt-0.5">{stock.branches?.address}</p>
                            </div>
                            <div className="text-right ml-2">
                              <p className={`font-bold ${stock.qty > 10 ? 'text-green-600' :
                                stock.qty > 0 ? 'text-yellow-600' :
                                  'text-red-600'
                                }`}>
                                {stock.qty > 0 ? `${stock.qty} unid.` : 'Sin stock'}
                              </p>
                              <p className="text-gray-600 mt-0.5">
                                S/. {(stock.price || product.price).toFixed(2)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </details>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}