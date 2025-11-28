// src/components/MobileSidebar.tsx - CORREGIDO Y RESPONSIVE ✅
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAppContext } from '../contexts/AppContext'

interface MobileSidebarProps {
  isOpen: boolean
  onClose: () => void
  categories: string[]
  onCategorySelect: (category: string) => void
}

export default function MobileSidebar({ 
  isOpen, 
  onClose, 
  categories, 
  onCategorySelect 
}: MobileSidebarProps) {
  const { user, logout, selectedBranch } = useAppContext()

  // Prevenir scroll del body cuando el sidebar está abierto
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 transition-opacity z-40 md:hidden ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Sidebar - ANCHO RESPONSIVE ✅ */}
      <div
        className={`fixed top-0 left-0 bottom-0 w-[85vw] max-w-sm bg-white shadow-xl transform transition-transform duration-300 ease-in-out z-50 md:hidden overflow-y-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header del sidebar */}
        <div className="bg-blue-600 text-white p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-bold truncate">🛠️ Ferretería</h2>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 flex-shrink-0"
              aria-label="Cerrar menú"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {user ? (
            <div>
              <p className="text-sm text-blue-100">Hola,</p>
              <p className="font-semibold truncate">{user.email}</p>
            </div>
          ) : (
            <Link
              to="/login"
              onClick={onClose}
              className="block bg-white text-blue-600 text-center py-2 rounded-lg font-semibold hover:bg-blue-50"
            >
              Iniciar Sesión
            </Link>
          )}
        </div>

        {/* Sucursal seleccionada */}
        {selectedBranch && (
          <div className="bg-blue-50 border-b border-blue-100 p-4">
            <p className="text-xs text-gray-600 mb-1">Sucursal actual:</p>
            <p className="font-semibold text-blue-700 truncate">📍 {selectedBranch.name}</p>
          </div>
        )}

        {/* Navegación principal */}
        <div className="py-2">
          <Link
            to="/"
            onClick={onClose}
            className="flex items-center px-4 sm:px-6 py-3 text-gray-700 hover:bg-gray-100"
          >
            <svg className="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span className="truncate">Inicio</span>
          </Link>

          <Link
            to="/productos"
            onClick={onClose}
            className="flex items-center px-4 sm:px-6 py-3 text-gray-700 hover:bg-gray-100"
          >
            <svg className="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <span className="truncate">Todos los Productos</span>
          </Link>

          <Link
            to="/sucursales"
            onClick={onClose}
            className="flex items-center px-4 sm:px-6 py-3 text-gray-700 hover:bg-gray-100"
          >
            <svg className="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="truncate">Sucursales</span>
          </Link>
        </div>

        {/* Categorías */}
        <div className="border-t py-2">
          <h3 className="px-4 sm:px-6 py-3 text-xs font-semibold text-gray-500 uppercase">
            Categorías
          </h3>
          {categories.map(category => (
            <button
              key={category}
              onClick={() => {
                onCategorySelect(category)
                onClose()
              }}
              className="w-full text-left px-4 sm:px-6 py-3 text-gray-700 hover:bg-gray-100 flex items-center"
            >
              <span className="mr-3 flex-shrink-0">
                {category === 'Herramientas' && '🔨'}
                {category === 'Pinturas' && '🎨'}
                {category === 'Eléctricos' && '⚡'}
                {category === 'Construcción' && '🏗️'}
                {!['Herramientas', 'Pinturas', 'Eléctricos', 'Construcción'].includes(category) && '📦'}
              </span>
              <span className="truncate">{category}</span>
            </button>
          ))}
        </div>

        {/* Área de usuario */}
        {user && (
          <div className="border-t py-2">
            <Link
              to="/account"
              onClick={onClose}
              className="flex items-center px-4 sm:px-6 py-3 text-gray-700 hover:bg-gray-100"
            >
              <svg className="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="truncate">Mi Cuenta</span>
            </Link>

            {user.email === 'diarionoticias9@gmail.com' && (
              <Link
                to="/admin"
                onClick={onClose}
                className="flex items-center px-4 sm:px-6 py-3 text-gray-700 hover:bg-gray-100"
              >
                <svg className="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="truncate">Panel Admin</span>
              </Link>
            )}

            <button
              onClick={() => {
                logout()
                onClose()
              }}
              className="w-full flex items-center px-4 sm:px-6 py-3 text-red-600 hover:bg-red-50"
            >
              <svg className="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="truncate">Cerrar Sesión</span>
            </button>
          </div>
        )}
      </div>
    </>
  )
}