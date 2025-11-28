// src/components/CartSyncBanner.tsx - BANNER PARA SINCRONIZAR CARRITO
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAppContext } from '../contexts/AppContext'

export function CartSyncBanner() {
  const { user, cart } = useAppContext()
  const [showBanner, setShowBanner] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    // Mostrar banner si hay items en el carrito y no está logueado
    if (!user && cart.length > 0 && !dismissed) {
      // Esperar 3 segundos antes de mostrar
      const timer = setTimeout(() => setShowBanner(true), 3000)
      return () => clearTimeout(timer)
    } else {
      setShowBanner(false)
    }
  }, [user, cart, dismissed])

  const handleDismiss = () => {
    setDismissed(true)
    setShowBanner(false)
  }

  if (!showBanner) return null

  return (
    <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 animate-slide-down w-full max-w-2xl px-4">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg shadow-2xl p-4">
        <div className="flex items-start justify-between gap-4">
          {/* Contenido */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <svg className="w-6 h-6 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="font-bold text-lg">¡Tu carrito está guardado!</h3>
            </div>
            <p className="text-sm text-blue-100 mb-3">
              Tienes <strong>{cart.length} producto{cart.length > 1 ? 's' : ''}</strong> en tu carrito local. 
              Inicia sesión para sincronizarlo en todos tus dispositivos.
            </p>

            {/* Botones */}
            <div className="flex flex-wrap gap-2">
              <Link
                to="/login"
                className="bg-white text-blue-600 px-4 py-2 rounded-lg font-semibold text-sm hover:bg-blue-50 transition-colors"
              >
                Iniciar Sesión
              </Link>
              <button
                onClick={handleDismiss}
                className="text-white border-2 border-white/30 px-4 py-2 rounded-lg font-semibold text-sm hover:bg-white/10 transition-colors"
              >
                Continuar sin cuenta
              </button>
            </div>
          </div>

          {/* Botón cerrar */}
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 p-1 hover:bg-white/20 rounded transition-colors"
            aria-label="Cerrar"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

// CSS para las animaciones
const styles = `
  @keyframes slide-down {
    from {
      opacity: 0;
      transform: translate(-50%, -20px);
    }
    to {
      opacity: 1;
      transform: translate(-50%, 0);
    }
  }

  .animate-slide-down {
    animation: slide-down 0.3s ease-out;
  }
`

// Inyectar estilos
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style')
  styleSheet.textContent = styles
  document.head.appendChild(styleSheet)
}