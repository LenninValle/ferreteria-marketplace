// src/pages/Home.tsx - LANDING MARKETPLACE
import { Link } from 'react-router-dom'
import { useAppContext } from '../contexts/AppContext'
import { useProducts } from '../hooks/useProducts'
import { ProductCard } from '../components/ProductCard'
import { Product } from '../types'
import { useToast } from '../contexts/ToastContext'
import { RecentlyViewed } from '../components/RecentlyViewed'

export default function Home() {
  const { addToCart, selectedBranch, cart } = useAppContext()
  const { error: showError } = useToast()

  const { products, loading } = useProducts('', '')

  const handleAddToCart = async (product: Product, qty: number = 1) => {
    if (product.availableQty <= 0) {
      showError('Producto sin stock')
      return
    }

    const existingCartItem = cart.find(item => item.product.id === product.id)
    const currentCartQty = existingCartItem ? existingCartItem.qty : 0

    if (currentCartQty >= product.availableQty) {
      showError(`No hay suficiente stock. Disponible: ${product.availableQty}`)
      return
    }

    await addToCart(product, qty)
  }

  const featuredProducts = products.slice(0, 8)

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Cargando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ========== HERO BANNER MARKETPLACE ========== */}
      <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-900 text-white">
        <div className="max-w-7xl mx-auto px-4 py-16 sm:py-24 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Todas las Ferreterías
              <br />
              <span className="text-yellow-300">en un Solo Lugar</span>
            </h1>
            <p className="text-xl sm:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto">
              Compara precios entre ferreterías, encuentra lo que necesitas
              y recibe en tu domicilio
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-xl mx-auto">
              <Link
                to="/sucursales"
                className="bg-yellow-400 text-gray-900 px-8 py-4 rounded-lg font-bold text-lg hover:bg-yellow-300 transition-all transform hover:scale-105 shadow-xl"
              >
                🏪 Ver Ferreterías
              </Link>
              <Link
                to="/productos"
                className="bg-white text-blue-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-blue-50 transition-all shadow-xl"
              >
                🔍 Buscar Productos
              </Link>
            </div>

            {/* Stats */}
            <div className="mt-12 grid grid-cols-3 gap-4 max-w-2xl mx-auto">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                <div className="text-3xl font-bold">10+</div>
                <div className="text-sm text-blue-200">Ferreterías</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                <div className="text-3xl font-bold">500+</div>
                <div className="text-sm text-blue-200">Productos</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                <div className="text-3xl font-bold">1000+</div>
                <div className="text-sm text-blue-200">Clientes</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========== ALERTA DE FERRETERÍA ========== */}
      {!selectedBranch ? (
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 border-b-4 border-orange-700 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left">
              <div className="flex items-center gap-3">
                <span className="text-4xl">🏪</span>
                <div>
                  <p className="text-white font-bold text-xl">
                    ¡Elige tu Ferretería!
                  </p>
                  <p className="text-orange-100">
                    Selecciona una ferretería para ver precios y disponibilidad
                  </p>
                </div>
              </div>
              <Link
                to="/sucursales"
                className="bg-white text-orange-600 px-8 py-3 rounded-lg font-bold hover:bg-orange-50 transition-all shadow-md whitespace-nowrap"
              >
                Ver Ferreterías →
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-green-500 to-green-600 border-b-4 border-green-700 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
              <div className="flex items-center gap-3">
                <span className="text-3xl">✅</span>
                <div>
                  <p className="text-white font-bold text-lg">
                    Comprando en: {selectedBranch.name}
                  </p>
                  <p className="text-green-100 text-sm">
                    {selectedBranch.address}
                  </p>
                </div>
              </div>
              <Link
                to="/sucursales"
                className="text-white font-semibold hover:text-green-100 transition-colors text-sm"
              >
                Cambiar ferretería →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ========== PRODUCTOS DESTACADOS ========== */}
      <div className="bg-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              ⭐ Productos Destacados
            </h2>
            <p className="text-gray-600 text-lg">
              Los más vendidos en todas nuestras ferreterías
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {featuredProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={(p, qty) => handleAddToCart(p, qty)}
                disabled={!selectedBranch}
              />
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/productos"
              className="inline-block bg-blue-600 text-white px-10 py-4 rounded-lg font-bold text-lg hover:bg-blue-700 transition-all transform hover:scale-105 shadow-lg"
            >
              Ver Todos los Productos →
            </Link>
          </div>
        </div>
      </div>

      {/* ========== CÓMO FUNCIONA ========== */}
      <div className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-12">
            ¿Cómo Funciona?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="text-6xl mb-4">🏪</div>
              <h3 className="text-xl font-bold mb-2">1. Elige tu Ferretería</h3>
              <p className="text-gray-600">
                Navega entre múltiples ferreterías y compara precios
              </p>
            </div>

            <div className="text-center p-6">
              <div className="text-6xl mb-4">🛒</div>
              <h3 className="text-xl font-bold mb-2">2. Agrega al Carrito</h3>
              <p className="text-gray-600">
                Selecciona los productos que necesitas
              </p>
            </div>

            <div className="text-center p-6">
              <div className="text-6xl mb-4">📦</div>
              <h3 className="text-xl font-bold mb-2">3. Recoge o Recibe</h3>
              <p className="text-gray-600">
                Retira en tienda o recibe en tu domicilio
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ========== VENTAJAS ========== */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">
            ¿Por qué Elegirnos?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center p-6 rounded-xl bg-blue-50">
              <div className="text-5xl mb-3">💰</div>
              <h3 className="font-bold mb-2">Mejores Precios</h3>
              <p className="text-sm text-gray-600">Compara entre ferreterías</p>
            </div>

            <div className="text-center p-6 rounded-xl bg-green-50">
              <div className="text-5xl mb-3">🚚</div>
              <h3 className="font-bold mb-2">Delivery Rápido</h3>
              <p className="text-sm text-gray-600">Recibe en 24-48 horas</p>
            </div>

            <div className="text-center p-6 rounded-xl bg-purple-50">
              <div className="text-5xl mb-3">✅</div>
              <h3 className="font-bold mb-2">Garantía</h3>
              <p className="text-sm text-gray-600">Productos certificados</p>
            </div>

            <div className="text-center p-6 rounded-xl bg-orange-50">
              <div className="text-5xl mb-3">🏪</div>
              <h3 className="font-bold mb-2">Múltiples Tiendas</h3>
              <p className="text-sm text-gray-600">10+ ferreterías</p>
            </div>
          </div>
        </div>
      </div>

      {/* ========== CTA VENDEDORES ========== */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="text-6xl mb-6">🏪</div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            ¿Tienes una Ferretería?
          </h2>
          <p className="text-xl mb-8 text-green-100">
            Únete a nuestra plataforma y llega a miles de clientes
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/unete-como-ferreteria"
              className="bg-white text-green-600 px-10 py-4 rounded-lg font-bold text-lg hover:bg-green-50 transition-all shadow-xl"
            >
              Solicitar Unirme
            </Link>
            <Link
              to="/login"
              className="border-2 border-white text-white px-10 py-4 rounded-lg font-bold text-lg hover:bg-white hover:text-green-600 transition-all"
            >
              Ya soy Vendedor
            </Link>
          </div>
        </div>
      </div>
      {/* Productos vistos recientemente */}
      <RecentlyViewed limit={6} />
    </div>
  )
}