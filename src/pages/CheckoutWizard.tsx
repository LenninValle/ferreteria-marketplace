// src/pages/CheckoutWizard.tsx - CORREGIDO PARA USAR useCheckout
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppContext } from '../contexts/AppContext'
import { useCheckout } from '../hooks/useCheckout'
import { useToast } from '../contexts/ToastContext'

type Step = 'delivery' | 'payment' | 'confirmation'

interface DeliveryInfo {
  fullName: string
  phone: string
  dni: string
  address: string
  city: string
  district: string
  reference: string
  deliveryType: 'pickup' | 'home'
}

interface PaymentInfo {
  method: 'cash' | 'card' | 'transfer'
  cardNumber?: string
  cardName?: string
  cardExpiry?: string
  cardCVV?: string
}

export default function CheckoutWizard() {
  const navigate = useNavigate()
  const { cart, selectedBranch } = useAppContext()
  const { processCheckout, processing } = useCheckout()
  const { success, error: showError } = useToast()

  const [currentStep, setCurrentStep] = useState<Step>('delivery')
  const [orderId, setOrderId] = useState<string>('')

  const [deliveryInfo, setDeliveryInfo] = useState<DeliveryInfo>({
    fullName: '',
    phone: '',
    dni: '',
    address: '',
    city: 'Lima',
    district: '',
    reference: '',
    deliveryType: 'home'
  })

  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo>({
    method: 'cash'
  })

  // Verificaciones iniciales
  useEffect(() => {
    if (cart.length === 0) {
      navigate('/carrito')
    }
    if (!selectedBranch) {
      showError('Por favor selecciona una sucursal')
      navigate('/sucursales')
    }
  }, [cart, selectedBranch, navigate])

  // Calcular totales
  const subtotal = cart.reduce((sum, item) => sum + (item.product.currentPrice * item.qty), 0)
  const deliveryCost = deliveryInfo.deliveryType === 'home' && selectedBranch?.has_delivery 
    ? (selectedBranch.delivery_cost || 0) 
    : 0
  const igv = subtotal * 0.18
  const total = subtotal + igv + deliveryCost

  // Paso 1: Información de entrega
  const handleDeliverySubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (deliveryInfo.deliveryType === 'home') {
      if (!deliveryInfo.fullName || !deliveryInfo.phone || !deliveryInfo.address || !deliveryInfo.district) {
        showError('Por favor completa todos los campos requeridos')
        return
      }
    } else {
      if (!deliveryInfo.fullName || !deliveryInfo.phone || !deliveryInfo.dni) {
        showError('Por favor completa tu nombre, teléfono y DNI')
        return
      }
    }

    setCurrentStep('payment')
  }

  // Paso 2: Pago
  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (paymentInfo.method === 'card') {
      if (!paymentInfo.cardNumber || !paymentInfo.cardName || !paymentInfo.cardExpiry || !paymentInfo.cardCVV) {
        showError('Por favor completa todos los datos de la tarjeta')
        return
      }
    }

    // Crear orden usando el formato correcto de useCheckout
    const customerData = {
      fullName: deliveryInfo.fullName,
      phone: deliveryInfo.phone,
      dni: deliveryInfo.dni || '',
      address: deliveryInfo.address || '',
      city: deliveryInfo.city || 'Lima',
      district: deliveryInfo.district || '',
      notes: deliveryInfo.reference || '',
      paymentMethod: paymentInfo.method,
      deliveryType: deliveryInfo.deliveryType
    }

    const result = await processCheckout(customerData)

    if (result.success && result.orderId) {
      setOrderId(result.orderId)
      setCurrentStep('confirmation')
      success('¡Pedido realizado exitosamente!')
    } else {
      showError(result.error || 'Error al procesar el pedido')
    }
  }

  // Renderizar pasos
  const renderStepIndicator = () => (
    <div className="flex items-center justify-center mb-8">
      <div className={`flex items-center ${currentStep === 'delivery' ? 'text-blue-600' : 'text-gray-400'}`}>
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
          currentStep === 'delivery' ? 'bg-blue-600 text-white' : 'bg-gray-200'
        }`}>
          1
        </div>
        <span className="ml-2 font-medium hidden sm:inline">Entrega</span>
      </div>

      <div className="w-8 sm:w-16 h-1 bg-gray-300 mx-2 sm:mx-4"></div>

      <div className={`flex items-center ${currentStep === 'payment' ? 'text-blue-600' : 'text-gray-400'}`}>
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
          currentStep === 'payment' ? 'bg-blue-600 text-white' : 'bg-gray-200'
        }`}>
          2
        </div>
        <span className="ml-2 font-medium hidden sm:inline">Pago</span>
      </div>

      <div className="w-8 sm:w-16 h-1 bg-gray-300 mx-2 sm:mx-4"></div>

      <div className={`flex items-center ${currentStep === 'confirmation' ? 'text-green-600' : 'text-gray-400'}`}>
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
          currentStep === 'confirmation' ? 'bg-green-600 text-white' : 'bg-gray-200'
        }`}>
          3
        </div>
        <span className="ml-2 font-medium hidden sm:inline">Confirmación</span>
      </div>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Finalizar Compra</h1>

      {renderStepIndicator()}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Formulario principal */}
        <div className="lg:col-span-2">
          {/* PASO 1: Entrega */}
          {currentStep === 'delivery' && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold mb-6">Información de Entrega</h2>

              <form onSubmit={handleDeliverySubmit} className="space-y-4">
                {/* Tipo de entrega */}
                <div>
                  <label className="block text-sm font-medium mb-2">Tipo de Entrega</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setDeliveryInfo({...deliveryInfo, deliveryType: 'home'})}
                      className={`p-4 border-2 rounded-lg transition-colors ${
                        deliveryInfo.deliveryType === 'home'
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                      disabled={!selectedBranch?.has_delivery}
                    >
                      <div className="text-3xl mb-2">🚚</div>
                      <div className="font-semibold">Delivery</div>
                      <div className="text-sm text-gray-600">
                        {selectedBranch?.has_delivery 
                          ? `S/. ${selectedBranch.delivery_cost?.toFixed(2) || '0.00'}`
                          : 'No disponible'
                        }
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeliveryInfo({...deliveryInfo, deliveryType: 'pickup'})}
                      className={`p-4 border-2 rounded-lg transition-colors ${
                        deliveryInfo.deliveryType === 'pickup'
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="text-3xl mb-2">🏪</div>
                      <div className="font-semibold">Recoger en Tienda</div>
                      <div className="text-sm text-gray-600">Gratis</div>
                    </button>
                  </div>
                </div>

                {/* Datos personales */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Nombre Completo *</label>
                    <input
                      type="text"
                      value={deliveryInfo.fullName}
                      onChange={(e) => setDeliveryInfo({...deliveryInfo, fullName: e.target.value})}
                      className="w-full border rounded-lg px-3 py-2"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Teléfono *</label>
                    <input
                      type="tel"
                      value={deliveryInfo.phone}
                      onChange={(e) => setDeliveryInfo({...deliveryInfo, phone: e.target.value})}
                      className="w-full border rounded-lg px-3 py-2"
                      required
                    />
                  </div>
                </div>

                {/* DNI (solo para pickup) */}
                {deliveryInfo.deliveryType === 'pickup' && (
                  <div>
                    <label className="block text-sm font-medium mb-1">DNI *</label>
                    <input
                      type="text"
                      value={deliveryInfo.dni}
                      onChange={(e) => setDeliveryInfo({...deliveryInfo, dni: e.target.value})}
                      className="w-full border rounded-lg px-3 py-2"
                      placeholder="12345678"
                      maxLength={8}
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">Necesario para recoger tu pedido</p>
                  </div>
                )}

                {/* Dirección (solo para delivery) */}
                {deliveryInfo.deliveryType === 'home' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium mb-1">Dirección *</label>
                      <input
                        type="text"
                        value={deliveryInfo.address}
                        onChange={(e) => setDeliveryInfo({...deliveryInfo, address: e.target.value})}
                        className="w-full border rounded-lg px-3 py-2"
                        placeholder="Calle, número, interior"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">Distrito *</label>
                      <input
                        type="text"
                        value={deliveryInfo.district}
                        onChange={(e) => setDeliveryInfo({...deliveryInfo, district: e.target.value})}
                        className="w-full border rounded-lg px-3 py-2"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">Referencia</label>
                      <input
                        type="text"
                        value={deliveryInfo.reference}
                        onChange={(e) => setDeliveryInfo({...deliveryInfo, reference: e.target.value})}
                        className="w-full border rounded-lg px-3 py-2"
                        placeholder="Casa con portón verde, al lado del parque..."
                      />
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700"
                >
                  Continuar al Pago →
                </button>
              </form>
            </div>
          )}

          {/* PASO 2: Pago */}
          {currentStep === 'payment' && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold mb-6">Método de Pago</h2>

              <form onSubmit={handlePaymentSubmit} className="space-y-4">
                {/* Métodos de pago */}
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setPaymentInfo({...paymentInfo, method: 'cash'})}
                    className={`w-full p-4 border-2 rounded-lg flex items-center justify-between ${
                      paymentInfo.method === 'cash'
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">💵</span>
                      <div className="text-left">
                        <div className="font-semibold">Efectivo</div>
                        <div className="text-sm text-gray-600">Paga al recibir tu pedido</div>
                      </div>
                    </div>
                    {paymentInfo.method === 'cash' && <span className="text-blue-600">✓</span>}
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentInfo({...paymentInfo, method: 'card'})}
                    className={`w-full p-4 border-2 rounded-lg flex items-center justify-between ${
                      paymentInfo.method === 'card'
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">💳</span>
                      <div className="text-left">
                        <div className="font-semibold">Tarjeta</div>
                        <div className="text-sm text-gray-600">Débito o crédito</div>
                      </div>
                    </div>
                    {paymentInfo.method === 'card' && <span className="text-blue-600">✓</span>}
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentInfo({...paymentInfo, method: 'transfer'})}
                    className={`w-full p-4 border-2 rounded-lg flex items-center justify-between ${
                      paymentInfo.method === 'transfer'
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">🏦</span>
                      <div className="text-left">
                        <div className="font-semibold">Transferencia</div>
                        <div className="text-sm text-gray-600">Yape, Plin o transferencia bancaria</div>
                      </div>
                    </div>
                    {paymentInfo.method === 'transfer' && <span className="text-blue-600">✓</span>}
                  </button>
                </div>

                {/* Formulario de tarjeta */}
                {paymentInfo.method === 'card' && (
                  <div className="space-y-4 mt-4 p-4 bg-gray-50 rounded-lg">
                    <div>
                      <label className="block text-sm font-medium mb-1">Número de Tarjeta</label>
                      <input
                        type="text"
                        value={paymentInfo.cardNumber}
                        onChange={(e) => setPaymentInfo({...paymentInfo, cardNumber: e.target.value})}
                        className="w-full border rounded-lg px-3 py-2"
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">Nombre en la Tarjeta</label>
                      <input
                        type="text"
                        value={paymentInfo.cardName}
                        onChange={(e) => setPaymentInfo({...paymentInfo, cardName: e.target.value})}
                        className="w-full border rounded-lg px-3 py-2"
                        placeholder="JUAN PEREZ"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Vencimiento</label>
                        <input
                          type="text"
                          value={paymentInfo.cardExpiry}
                          onChange={(e) => setPaymentInfo({...paymentInfo, cardExpiry: e.target.value})}
                          className="w-full border rounded-lg px-3 py-2"
                          placeholder="MM/AA"
                          maxLength={5}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-1">CVV</label>
                        <input
                          type="text"
                          value={paymentInfo.cardCVV}
                          onChange={(e) => setPaymentInfo({...paymentInfo, cardCVV: e.target.value})}
                          className="w-full border rounded-lg px-3 py-2"
                          placeholder="123"
                          maxLength={4}
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setCurrentStep('delivery')}
                    className="flex-1 border-2 border-gray-300 py-3 rounded-lg font-semibold hover:bg-gray-50"
                  >
                    ← Volver
                  </button>

                  <button
                    type="submit"
                    disabled={processing}
                    className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50"
                  >
                    {processing ? 'Procesando...' : 'Confirmar Pedido'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* PASO 3: Confirmación */}
          {currentStep === 'confirmation' && (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <div className="text-6xl mb-4">✅</div>
              <h2 className="text-3xl font-bold text-green-600 mb-4">¡Pedido Confirmado!</h2>
              <p className="text-gray-600 mb-2">Tu pedido ha sido recibido exitosamente</p>
              <p className="text-sm text-gray-500 mb-6">Número de pedido: #{orderId.substring(0, 8)}</p>

              <div className="bg-blue-50 rounded-lg p-4 mb-6">
                <p className="text-sm text-blue-800">
                  {deliveryInfo.deliveryType === 'pickup' 
                    ? `📍 Recuerda traer tu DNI para recoger tu pedido en ${selectedBranch?.name}`
                    : '🚚 Tu pedido será entregado en la dirección proporcionada'
                  }
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => navigate('/account')}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700"
                >
                  Ver Mis Pedidos
                </button>

                <button
                  onClick={() => navigate('/')}
                  className="flex-1 border-2 border-gray-300 py-3 rounded-lg font-semibold hover:bg-gray-50"
                >
                  Volver al Inicio
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Resumen del pedido */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
            <h3 className="text-xl font-bold mb-4">Resumen del Pedido</h3>

            <div className="space-y-3 mb-4">
              {cart.map((item) => (
                <div key={item.product.id} className="flex justify-between text-sm">
                  <span className="truncate mr-2">{item.product.name} x{item.qty}</span>
                  <span className="whitespace-nowrap">S/. {(item.product.currentPrice * item.qty).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>S/. {subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between">
                <span>IGV (18%):</span>
                <span>S/. {igv.toFixed(2)}</span>
              </div>

              <div className="flex justify-between">
                <span>Delivery:</span>
                <span>S/. {deliveryCost.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-xl font-bold border-t pt-2">
                <span>Total:</span>
                <span>S/. {total.toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-600">
                🏪 {selectedBranch?.name}
              </p>
              {deliveryInfo.deliveryType === 'pickup' && (
                <p className="text-xs text-blue-600 mt-1">
                  📍 Retiro en tienda
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}