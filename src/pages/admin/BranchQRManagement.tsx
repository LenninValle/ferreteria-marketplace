// src/pages/admin/BranchQRManagement.tsx - GESTIÓN DE QRs EN ADMIN
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BranchQRGenerator } from '../../components/BranchQRGenerator'
import { useAppContext } from '../../contexts/AppContext'

export default function BranchQRManagement() {
  const { supabase } = useAppContext()
  const [branches, setBranches] = useState<any[]>([])
  const [viewMode, setViewMode] = useState<'single' | 'all'>('single')

  useEffect(() => {
    loadBranches()
  }, [])

  const loadBranches = async () => {
    try {
      const { data, error } = await supabase
        .from('branches')
        .select('*')
        .eq('is_active', true)
      
      if (error) throw error
      setBranches(data || [])
    } catch (error) {
      console.error('Error loading branches:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">📱 Códigos QR por Sucursal</h1>
              <p className="text-gray-600 mt-2">
                Genera códigos QR para que los clientes vean productos de cada sucursal
              </p>
            </div>
            <Link
              to="/admin"
              className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 font-medium"
            >
              ← Volver al Panel
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Sucursales Totales</p>
                  <p className="text-3xl font-bold text-gray-900">{branches.length}</p>
                </div>
                <div className="text-4xl">🏪</div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">QRs Disponibles</p>
                  <p className="text-3xl font-bold text-blue-600">{branches.length}</p>
                </div>
                <div className="text-4xl">📱</div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Formato</p>
                  <p className="text-xl font-bold text-green-600">PNG / Poster</p>
                </div>
                <div className="text-4xl">🖼️</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md p-2 mb-6 flex gap-2">
          <button
            onClick={() => setViewMode('single')}
            className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-colors ${
              viewMode === 'single'
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            📱 Generar Individual
          </button>
          <button
            onClick={() => setViewMode('all')}
            className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-colors ${
              viewMode === 'all'
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            📦 Generar Todas
          </button>
        </div>

        {/* Contenido */}
        {viewMode === 'single' ? (
          <BranchQRGenerator />
        ) : (
          <BranchQRGenerator showAll />
        )}

        {/* Guía de Implementación */}
        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold mb-6">📖 Guía de Implementación</h2>

          <div className="space-y-6">
            {/* Paso 1 */}
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-xl">
                1
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">Generar QR</h3>
                <p className="text-gray-600">
                  Selecciona la sucursal y descarga el QR o el poster completo.
                  El poster incluye el nombre de la sucursal, dirección e instrucciones.
                </p>
              </div>
            </div>

            {/* Paso 2 */}
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-xl">
                2
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">Imprimir</h3>
                <p className="text-gray-600">
                  Imprime en tamaño A4 o mayor. Recomendamos plastificar para mayor durabilidad.
                  Usa papel de buena calidad para que el QR sea fácil de escanear.
                </p>
              </div>
            </div>

            {/* Paso 3 */}
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-xl">
                3
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">Colocar</h3>
                <p className="text-gray-600">
                  Coloca el poster en un lugar visible afuera del local:
                  entrada principal, vitrina, junto a horarios o en el mostrador.
                </p>
              </div>
            </div>

            {/* Paso 4 */}
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-xl">
                4
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">¡Listo!</h3>
                <p className="text-gray-600">
                  Los clientes escanean el QR, se abre la app con esa sucursal pre-seleccionada,
                  ven productos con stock real y pueden comprar directamente.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Beneficios */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border-2 border-blue-200">
            <h3 className="font-bold text-xl text-blue-900 mb-4">✨ Beneficios para el Cliente</h3>
            <ul className="space-y-2 text-blue-800">
              <li className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                Ve stock real de esa sucursal específica
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                No pierde tiempo buscando la sucursal
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                Compra desde afuera del local
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                Puede recoger en tienda
              </li>
            </ul>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border-2 border-green-200">
            <h3 className="font-bold text-xl text-green-900 mb-4">🚀 Beneficios para la Ferretería</h3>
            <ul className="space-y-2 text-green-800">
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">✓</span>
                Más ventas desde la calle
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">✓</span>
                Clientes pre-filtrados por sucursal
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">✓</span>
                Reduce consultas de stock
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">✓</span>
                Presencia digital sin costo adicional
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}