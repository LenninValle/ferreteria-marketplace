// src/components/QRWelcomeBanner.tsx - BANNER DE BIENVENIDA AL ESCANEAR QR
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

interface Branch {
  id: string
  name: string
  address: string
  phone?: string
}

export function QRWelcomeBanner() {
  const [show, setShow] = useState(false)
  const [isQRScan, setIsQRScan] = useState(false)
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null)

  useEffect(() => {
    // Verificar si llegó por QR
    const qrBranch = localStorage.getItem('qr_branch')
    const qrScanned = localStorage.getItem('qr_scanned')
    const welcomed = sessionStorage.getItem('qr_welcomed')
    const branchData = localStorage.getItem('selected_branch')
    
    if (qrBranch && qrScanned && !welcomed && branchData) {
      try {
        const branch = JSON.parse(branchData)
        
        // Verificar que sea reciente (últimas 2 horas)
        const scannedDate = new Date(qrScanned)
        const now = new Date()
        const hoursDiff = (now.getTime() - scannedDate.getTime()) / (1000 * 60 * 60)
        
        if (hoursDiff < 2) {
          setSelectedBranch(branch)
          setIsQRScan(true)
          setShow(true)
          // Marcar como mostrado
          sessionStorage.setItem('qr_welcomed', 'true')
        }
      } catch (error) {
        console.error('Error parsing branch data:', error)
      }
    }
  }, [])

  const handleClose = () => {
    setShow(false)
  }

  if (!show || !selectedBranch || !isQRScan) return null

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 animate-fade-in"
        onClick={handleClose}
      />

      {/* Modal de Bienvenida */}
      <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md mx-4 animate-slide-up">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header con gradiente */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-8 text-center">
            <div className="text-6xl mb-4">👋</div>
            <h2 className="text-3xl font-bold text-white mb-2">
              ¡Bienvenido!
            </h2>
            <p className="text-blue-100 text-lg">
              Estás viendo productos de:
            </p>
          </div>

          {/* Contenido */}
          <div className="p-6">
            {/* Info de la sucursal */}
            <div className="bg-blue-50 rounded-xl p-4 mb-6 border-2 border-blue-200">
              <div className="flex items-start gap-3">
                <div className="text-3xl">🏪</div>
                <div className="flex-1">
                  <h3 className="font-bold text-xl text-gray-900 mb-1">
                    {selectedBranch.name}
                  </h3>
                  <p className="text-gray-600 text-sm flex items-center gap-1">
                    <span>📍</span>
                    {selectedBranch.address}
                  </p>
                  {selectedBranch.phone && (
                    <p className="text-gray-600 text-sm flex items-center gap-1 mt-1">
                      <span>📞</span>
                      {selectedBranch.phone}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Beneficios */}
            <div className="space-y-3 mb-6">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-bold">✓</span>
                </div>
                <p className="text-gray-700 pt-1">
                  <span className="font-semibold">Stock real</span> de esta sucursal
                </p>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-bold">✓</span>
                </div>
                <p className="text-gray-700 pt-1">
                  <span className="font-semibold">Precios</span> y disponibilidad actualizados
                </p>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-bold">✓</span>
                </div>
                <p className="text-gray-700 pt-1">
                  Puedes <span className="font-semibold">comprar</span> y recoger en tienda
                </p>
              </div>
            </div>

            {/* Botones */}
            <div className="space-y-3">
              <Link
                to="/productos"
                onClick={handleClose}
                className="block w-full bg-blue-600 text-white text-center px-6 py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition-colors shadow-lg"
              >
                🛒 Ver Productos
              </Link>

              <button
                onClick={handleClose}
                className="block w-full bg-gray-100 text-gray-700 text-center px-6 py-3 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              >
                Cerrar
              </button>
            </div>

            {/* Nota */}
            <p className="text-xs text-gray-500 text-center mt-4">
              Puedes cambiar de sucursal en cualquier momento desde el menú
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translate(-50%, -40%);
          }
          to {
            opacity: 1;
            transform: translate(-50%, -50%);
          }
        }
        
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
        
        .animate-slide-up {
          animation: slide-up 0.4s ease-out;
        }
      `}</style>
    </>
  )
}