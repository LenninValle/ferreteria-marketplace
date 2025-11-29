// src/components/Header.tsx - CON ACCESO ADMIN PARA EMPLEADOS, MANAGERS Y ADMINISTRADORES ✅
import { Link, useLocation } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import { useAppContext } from '../contexts/AppContext'
import { PredictiveSearchBar } from './PredictiveSearchBar'
import { MiniCart } from './MiniCart'
import { AuthModal } from './AuthModal'

// Componente de Dropdown de Usuario
function UserDropdown() {
  const { user, logout, hasPermission, getCurrentRole } = useAppContext()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  if (!user) return null

  const userRole = getCurrentRole()
  const roleLabel = userRole === 'administrator' ? 'Admin' :
    userRole === 'manager' ? 'Manager' :
      userRole === 'employee' ? 'Empleado' : 'Cliente'

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
      >
        <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold text-sm">
          {user.email?.charAt(0).toUpperCase() || 'U'}
        </div>

        <div className="hidden lg:block text-left">
          <p className="text-sm font-medium text-gray-900 truncate max-w-[150px]">
            {user.email || 'Usuario'}
          </p>
          <p className="text-xs text-gray-500">
            {roleLabel}
          </p>
        </div>

        <svg
          className={`w-4 h-4 text-gray-600 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-semibold text-gray-900 truncate">{user.email || 'Usuario'}</p>
            <p className="text-xs text-gray-500 mt-1">
              {userRole === 'administrator' ? 'Administrador' :
                userRole === 'manager' ? 'Manager' :
                  userRole === 'employee' ? 'Empleado' : 'Cliente'}
            </p>
          </div>

          <div className="py-2">
            <Link
              to="/account"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span>Mi Cuenta</span>
            </Link>

            {hasPermission('employee') && (
              <Link
                to="/admin"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>Panel Admin</span>
              </Link>
            )}
          </div>

          <div className="border-t border-gray-100 my-2"></div>

          <button
            onClick={() => {
              logout()
              setIsOpen(false)
            }}
            className="flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors w-full"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>Cerrar Sesión</span>
          </button>
        </div>
      )}
    </div>
  )
}

export function Header() {
  const location = useLocation()
  const { user, cart, logout, hasPermission } = useAppContext()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)

  // No mostrar header en la página de login
  if (location.pathname === '/login') {
    return null
  }

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      {/* Header principal - ESTRUCTURA ORIGINAL EN DESKTOP */}
      <div className="p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center gap-4">
            {/* Logo - Mismo diseño original */}
            <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0">
              <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center shadow-md group-hover:shadow-lg group-hover:scale-105 transition-all">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div className="hidden lg:block">
                <p className="text-xs text-gray-500">Bienvenido a</p>
                <p className="text-base font-bold text-gray-900 group-hover:text-blue-600 transition-colors">Ferretería</p>
              </div>
            </Link>

            {/* 🔍 BUSCADOR PREDICTIVO - MISMA POSICIÓN ORIGINAL */}
            <div className="hidden lg:block flex-1 max-w-2xl">
              <PredictiveSearchBar />
            </div>

            {/* Navegación - MISMA POSICIÓN ORIGINAL */}
            <nav className="hidden lg:flex space-x-4 items-center mr-3">


              <Link to="/sucursales" className="flex items-center gap-2 text-gray-700 hover:text-blue-600 font-medium transition-colors group">
                <div className="w-8 h-8 rounded-lg bg-orange-100 group-hover:bg-orange-200 flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <span>Ferreterías</span>
              </Link>

              <Link
                to="/unete-como-ferreteria"
                className="flex items-center gap-2 text-gray-700 hover:text-blue-600 font-medium transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div className="hidden lg:block text-left">
                  <p className="text-xs text-gray-500">¿Eres vendedor?</p>
                  <p className="text-sm font-semibold">Únete como Ferretería</p>
                </div>
              </Link>
            </nav>

            {/* Usuario y Carrito - MISMA POSICIÓN ORIGINAL */}
            <div className="hidden lg:flex items-center space-x-3 flex-shrink-0">
              {user ? (
                <UserDropdown />
              ) : (
                <button
                  onClick={() => setIsAuthModalOpen(true)}
                  className="flex items-center gap-2 text-gray-700 hover:text-blue-600 font-medium transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <div className="hidden lg:block text-left">
                    <p className="text-xs text-gray-500">¡Bienvenido!</p>
                    <p className="text-sm font-semibold">Identifícate / Regístrate</p>
                  </div>
                </button>
              )}
              <MiniCart />
            </div>

            {/* Carrito móvil y menú hamburguesa */}
            <div className="flex lg:hidden items-center gap-3">
              {/* Carrito móvil */}
              <Link
                to="/carrito"
                className="relative text-gray-700 hover:text-blue-600"
                data-cart-icon
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {cart && cart.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cart.length}
                  </span>
                )}
              </Link>

              {/* Botón menú hamburguesa */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>

          {/* Buscador en móvil - Debajo del header principal */}
          <div className="lg:hidden mt-3">
            <PredictiveSearchBar />
          </div>
        </div>
      </div>

      {/* Menú móvil */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-white border-t">
          <div className="px-4 py-3 space-y-2">
            <Link
              to="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg hover:bg-gray-100 font-medium"
            >
              Inicio
            </Link>
            <Link
              to="/productos"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg hover:bg-gray-100 font-medium"
            >
              Productos
            </Link>
            <Link
              to="/sucursales"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg hover:bg-gray-100 font-medium"
            >
              Sucursales
            </Link>
            <Link
              to="/unete-como-ferreteria"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 font-medium text-center"
            >
              🏪 ¿Tienes una Ferretería?
            </Link>

            {/* Usuario en móvil */}
            {user ? (
              <>
                <Link
                  to="/account"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg hover:bg-gray-100 font-medium"
                >
                  Mi Cuenta
                </Link>
                {hasPermission('employee') && (
                  <Link
                    to="/admin"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg hover:bg-gray-100 font-medium"
                  >
                    Panel Admin
                  </Link>
                )}
                <button
                  onClick={() => {
                    logout()
                    setIsMobileMenuOpen(false)
                  }}
                  className="block w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 font-medium text-red-600"
                >
                  Cerrar Sesión
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-center"
              >
                Iniciar Sesión
              </Link>
            )}
          </div>
        </div>
      )}
      {/* Modal de autenticación */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </header>

  )
}