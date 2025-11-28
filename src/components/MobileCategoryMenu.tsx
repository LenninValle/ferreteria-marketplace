// src/components/MobileCategoryMenu.tsx - VERSIÓN SIMPLIFICADA
import { Product } from '../types'

interface Category {
  id: string
  name: string
  slug?: string
}

interface MobileCategoryMenuProps {
  isOpen: boolean
  onClose: () => void
  categories: Category[]
  products: Product[]
  onCategorySelect: (category: string) => void
}

export function MobileCategoryMenu({
  isOpen,
  onClose,
  categories,
  onCategorySelect
}: MobileCategoryMenuProps) {

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, string> = {
      'Herramientas': '🔨',
      'Pinturas': '🎨',
      'Eléctricos': '⚡',
      'Construcción': '🏗️',
      'Plomería': '🚰',
      'Ferretería': '🔧',
      'Jardín': '🌱',
      'Seguridad': '🔒',
      'Iluminación': '💡',
      'Adhesivos': '🧴'
    }
    return icons[category] || '📦'
  }

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden animate-fadeIn"
        onClick={onClose}
      />

      {/* Sidebar */}
      <div className="fixed top-0 left-0 h-full w-80 max-w-[85vw] bg-white shadow-2xl z-50 overflow-y-auto animate-slideInLeft md:hidden">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 flex items-center justify-between shadow-md z-10">
          <h2 className="text-xl font-bold flex items-center space-x-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            <span>Categorías</span>
          </h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-full transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Lista de Categorías - SIN ACORDEÓN */}
        <div className="p-4 space-y-2">
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => {
                onCategorySelect(category.name)
                onClose()
              }}
              className="w-full flex items-center justify-between p-4 bg-white hover:bg-blue-50 border border-gray-200 rounded-lg transition-all shadow-sm hover:shadow-md group"
            >
              <div className="flex items-center space-x-3">
                <span className="text-3xl">{getCategoryIcon(category.name)}</span>
                <span className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
                  {category.name}
                </span>
              </div>
              <svg 
                className="w-6 h-6 text-gray-400 group-hover:text-blue-600 transition-colors"
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ))}
        </div>
      </div>
    </>
  )
}