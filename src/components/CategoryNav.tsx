// src/components/CategoryNav.tsx
import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAppContext } from '../contexts/AppContext'
import { Category } from '../types'

export function CategoryNav() {
  const { supabase } = useAppContext()
  const navigate = useNavigate()
  const location = useLocation()
  
  const [categories, setCategories] = useState<Category[]>([])
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false)
  const [subcategories, setSubcategories] = useState<any[]>([])
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null)

  // Cargar categorías
  useEffect(() => {
    const loadCategories = async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('display_order')

      if (!error && data) {
        setCategories(data)
      }
    }
    loadCategories()
  }, [supabase])

  // Cargar subcategorías
  useEffect(() => {
    const loadSubcategories = async () => {
      const { data, error } = await supabase
        .from('subcategories')
        .select('*')
        .eq('is_active', true)
        .order('display_order')

      if (!error && data) {
        setSubcategories(data)
      }
    }
    loadSubcategories()
  }, [supabase])

  const handleCategoryClick = (categoryName: string) => {
    // Si ya estamos en productos, actualizar el query param
    if (location.pathname === '/productos') {
      // Actualizar la URL con el parámetro de categoría
      const searchParams = new URLSearchParams(location.search)
      searchParams.set('category', categoryName)
      navigate(`/productos?${searchParams.toString()}`, { replace: true })
    } else {
      // Si no, navegar a productos con la categoría
      navigate(`/productos?category=${encodeURIComponent(categoryName)}`)
    }
  }

  const handleSubcategoryClick = (categoryName: string, subcategoryId: string) => {
    if (location.pathname === '/productos') {
      const searchParams = new URLSearchParams(location.search)
      searchParams.set('category', categoryName)
      searchParams.set('subcategory', subcategoryId)
      navigate(`/productos?${searchParams.toString()}`, { replace: true })
    } else {
      navigate(`/productos?category=${encodeURIComponent(categoryName)}&subcategory=${subcategoryId}`)
    }
  }

  // Filtrar subcategorías por categoría
  const getSubcategoriesByCategory = (categoryId: string) => {
    return subcategories.filter(sub => sub.category_id === categoryId)
  }

  const handleAllCategories = () => {
    if (location.pathname === '/productos') {
      // Quitar el parámetro de categoría
      const searchParams = new URLSearchParams(location.search)
      searchParams.delete('category')
      searchParams.delete('subcategory')
      const newSearch = searchParams.toString()
      navigate(`/productos${newSearch ? `?${newSearch}` : ''}`, { replace: true })
    } else {
      navigate('/productos')
    }
  }

  return (
    <div className="bg-white py-2">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center gap-4 h-12">
          {/* Dropdown de Menú - Con hover */}
          <div 
            className="relative flex-shrink-0"
            onMouseEnter={() => setIsMenuOpen(true)}
            onMouseLeave={() => setIsMenuOpen(false)}
          >
            <button
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <span>Menú</span>
              <svg className={`w-4 h-4 transition-transform ${isMenuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Dropdown content con subcategorías */}
            {isMenuOpen && (
              <div className="absolute top-full left-0 mt-0 flex z-50 max-h-[80vh]">
                {/* Panel de categorías */}
                <div className="w-64 bg-white rounded-b-lg shadow-xl border-l border-r border-b overflow-y-auto">
                  <div className="p-2">
                    <button
                      onClick={() => {
                        handleAllCategories()
                        setIsMenuOpen(false)
                      }}
                      className="w-full text-left px-4 py-3 rounded-lg transition-colors hover:bg-gray-50 text-gray-700"
                    >
                      📦 Todas las categorías
                    </button>
                    
                    {categories.map(category => {
                      const categorySubcategories = getSubcategoriesByCategory(category.id)
                      return (
                        <button
                          key={category.id}
                          onMouseEnter={() => setHoveredCategory(category.id)}
                          onClick={() => {
                            handleCategoryClick(category.name)
                            setIsMenuOpen(false)
                            setHoveredCategory(null)
                          }}
                          className={`w-full text-left px-4 py-3 rounded-lg transition-colors flex items-center justify-between hover:bg-blue-50 text-gray-700 ${
                            hoveredCategory === category.id ? 'bg-blue-50' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{category.icon || '📦'}</span>
                            <span>{category.name}</span>
                          </div>
                          {categorySubcategories.length > 0 && (
                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Panel de subcategorías (aparece al hacer hover) */}
                {hoveredCategory && getSubcategoriesByCategory(hoveredCategory).length > 0 && (
                  <div 
                    className="w-64 bg-white shadow-xl border-r border-t border-b rounded-r-lg overflow-y-auto"
                    onMouseEnter={() => setHoveredCategory(hoveredCategory)}
                  >
                    <div className="p-2">
                      <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase">
                        Subcategorías
                      </div>
                      {getSubcategoriesByCategory(hoveredCategory).map(subcategory => {
                        const category = categories.find(c => c.id === hoveredCategory)
                        return (
                          <button
                            key={subcategory.id}
                            onClick={() => {
                              if (category) {
                                handleSubcategoryClick(category.name, subcategory.id)
                                setIsMenuOpen(false)
                                setHoveredCategory(null)
                              }
                            }}
                            className="w-full text-left px-4 py-3 rounded-lg transition-colors hover:bg-blue-50 text-gray-700 flex items-center gap-2"
                          >
                            {subcategory.icon && <span>{subcategory.icon}</span>}
                            <span>{subcategory.name}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Categorías horizontales */}
          <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar flex-1">
            <div className="flex items-center gap-2">
              {categories.slice(0, 8).map(category => (
                <button
                  key={category.id}
                  onClick={() => handleCategoryClick(category.name)}
                  className="px-3 py-2 rounded-lg whitespace-nowrap text-sm font-medium transition-colors flex items-center gap-1.5 flex-shrink-0 bg-gray-100 text-gray-700 hover:bg-gray-200"
                >
                  <span>{category.name}</span>
                </button>
              ))}
              
              {/* Dropdown "Más +" */}
              {categories.length > 8 && (
                <div 
                  className="relative flex-shrink-0"
                  onMouseEnter={() => setIsMoreMenuOpen(true)}
                  onMouseLeave={() => setIsMoreMenuOpen(false)}
                >
                  <button
                    id="mas-categorias-btn"
                    className="px-3 py-2 rounded-lg whitespace-nowrap text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors flex items-center gap-1.5"
                  >
                    <span>Más ({categories.length - 8})</span>
                    <svg className={`w-3.5 h-3.5 transition-transform ${isMoreMenuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* Dropdown de categorías restantes */}
                  {isMoreMenuOpen && (
                    <div 
                      className="fixed w-64 bg-white rounded-b-lg shadow-xl border-l border-r border-b z-[9999] max-h-[400px] overflow-y-auto"
                      style={{
                        top: (() => {
                          const btn = document.getElementById('mas-categorias-btn')
                          if (btn) {
                            const rect = btn.getBoundingClientRect()
                            return `${rect.bottom}px`
                          }
                          return '140px'
                        })(),
                        right: (() => {
                          const btn = document.getElementById('mas-categorias-btn')
                          if (btn) {
                            const rect = btn.getBoundingClientRect()
                            return `${window.innerWidth - rect.right}px`
                          }
                          return '20px'
                        })(),
                      }}
                    >
                      <div className="p-2">
                        {categories.slice(8).map(category => (
                          <button
                            key={category.id}
                            onClick={() => {
                              handleCategoryClick(category.name)
                              setIsMoreMenuOpen(false)
                            }}
                            className="w-full text-left px-4 py-3 rounded-lg transition-colors hover:bg-gray-50 text-gray-700"
                          >
                            {category.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  )
}