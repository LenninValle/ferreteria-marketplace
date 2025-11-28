// src/pages/CartPage.tsx - PÁGINA DEL CARRITO CON COMPARTIR
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppContext } from '../contexts/AppContext'
import { ShareCartModal } from '../components/ShareCartModal'

export default function CartPage() {
  const { cart, removeFromCart, updateCartQuantity, selectedBranch } = useAppContext()
  const navigate = useNavigate()
  const [showShareModal, setShowShareModal] = useState(false)

  // Calcular totales
  const subtotal = cart.reduce((sum, item) => sum + (item.product.currentPrice * item.qty), 0)
  const tax = subtotal * 0.18 // IGV 18%
  const total = subtotal + tax

  const handleCheckout = () => {
    if (!selectedBranch) {
      alert('Por favor selecciona una sucursal primero')
      return
    }
    navigate('/checkout')
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-9xl mb-4">🛒</div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Tu carrito está vacío</h2>
          <p className="text-gray-600 mb-8">¡Agrega algunos productos para empezar!</p>
          <Link
            to="/productos"
            className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Explorar Productos
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            🛒 Mi Carrito
            <span className="text-gray-500 text-xl ml-3">({cart.length} {cart.length === 1 ? 'producto' : 'productos'})</span>
          </h1>
        </div>

        {/* Alerta de sucursal */}
        {!selectedBranch && (
          <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-3">
              <svg className="w-6 h-6 text-yellow-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <p className="font-semibold text-yellow-900">Selecciona una sucursal</p>
                <p className="text-sm text-yellow-700">Necesitas seleccionar una sucursal para continuar con la compra</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Lista de productos */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <div
                key={item.product.id}
                className="bg-white rounded-lg shadow-md border-2 border-gray-200 overflow-hidden hover:border-blue-400 transition-colors"
              >
                <div className="p-4 sm:p-6">
                  <div className="flex gap-4">
                    {/* Imagen */}
                    <Link to={`/producto/${item.product.id}`} className="flex-shrink-0">
                      <div className="w-24 h-24 sm:w-32 sm:h-32 bg-gray-100 rounded-lg overflow-hidden">
                        {item.product.images?.[0] ? (
                          <img
                            src={item.product.images[0]}
                            alt={item.product.name}
                            className="w-full h-full object-cover hover:scale-110 transition-transform"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="text-4xl">📦</span>
                          </div>
                        )}
                      </div>
                    </Link>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex-1">
                          <Link to={`/producto/${item.product.id}`}>
                            <h3 className="font-bold text-gray-900 text-lg hover:text-blue-600 transition-colors line-clamp-2">
                              {item.product.name}
                            </h3>
                          </Link>
                          <p className="text-sm text-gray-500 mt-1">{item.product.category}</p>
                          {item.product.sku && (
                            <p className="text-xs text-gray-400 mt-1">SKU: {item.product.sku}</p>
                          )}
                        </div>

                        {/* Botón eliminar */}
                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Eliminar"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>

                      {/* Precio y cantidad */}
                      <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        {/* Selector de cantidad */}
                        <div className="flex items-center gap-2 sm:gap-3">
                          <label className="text-sm font-medium text-gray-700 hidden sm:inline">Cantidad:</label>
                          <label className="text-sm font-medium text-gray-700 sm:hidden">Cant:</label>
                          <div className="flex items-center border-2 border-gray-300 rounded-lg">
                            <button
                              onClick={() => updateCartQuantity(item.product.id, Math.max(1, item.qty - 1))}
                              className="px-2 sm:px-3 py-2 hover:bg-gray-100 transition-colors"
                              disabled={item.qty <= 1}
                            >
                              −
                            </button>
                            <input
                              type="number"
                              value={item.qty}
                              onChange={(e) => {
                                const newQty = parseInt(e.target.value) || 1
                                updateCartQuantity(item.product.id, Math.max(1, Math.min(item.product.availableQty, newQty)))
                              }}
                              className="w-12 sm:w-16 text-center py-2 border-l border-r border-gray-300 focus:outline-none"
                              min="1"
                              max={item.product.availableQty}
                            />
                            <button
                              onClick={() => updateCartQuantity(item.product.id, Math.min(item.product.availableQty, item.qty + 1))}
                              className="px-2 sm:px-3 py-2 hover:bg-gray-100 transition-colors"
                              disabled={item.qty >= item.product.availableQty}
                            >
                              +
                            </button>
                          </div>
                          <span className="text-xs text-gray-500 hidden sm:inline">
                            (Máx: {item.product.availableQty})
                          </span>
                        </div>

                        {/* Precio */}
                        <div className="text-right">
                          <p className="text-sm text-gray-500">Precio unitario</p>
                          <p className="text-lg font-bold text-blue-600">
                            S/. {item.product.currentPrice.toFixed(2)}
                          </p>
                          <p className="text-sm font-semibold text-gray-900 mt-1">
                            Subtotal: S/. {(item.product.currentPrice * item.qty).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Resumen del pedido */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md border-2 border-gray-200 p-6 sticky top-4">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Resumen del Pedido</h2>

              {/* Sucursal seleccionada */}
              {selectedBranch && (
                <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm font-semibold text-blue-900">📍 Sucursal:</p>
                  <p className="text-sm text-blue-700">{selectedBranch.name}</p>
                </div>
              )}

              {/* Totales */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal:</span>
                  <span className="font-semibold">S/. {subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>IGV (18%):</span>
                  <span className="font-semibold">S/. {tax.toFixed(2)}</span>
                </div>
                <div className="border-t-2 border-gray-200 pt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-900">Total:</span>
                    <span className="text-2xl font-bold text-blue-600">S/. {total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Botones de acción */}
              <div className="space-y-3">
                {/* Botón Compartir */}
                <button
                  onClick={() => setShowShareModal(true)}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                  Compartir Carrito
                </button>

                {/* Botón Finalizar Compra */}
                <button
                  onClick={handleCheckout}
                  disabled={!selectedBranch}
                  className="w-full bg-blue-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  {selectedBranch ? '💳 Proceder al Pago' : '📍 Selecciona Sucursal'}
                </button>

                {/* Botón Continuar Comprando */}
                <Link
                  to="/productos"
                  className="block w-full text-center border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                >
                  Seguir Comprando
                </Link>
              </div>

              {/* Información adicional */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Envío disponible</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Recojo en tienda</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Pago seguro</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Compartir */}
      <ShareCartModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
      />
    </div>
  )
}