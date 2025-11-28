// src/components/PredictiveSearchBar.tsx
import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppContext } from '../contexts/AppContext'
import { useToast } from '../contexts/ToastContext'
import { Product } from '../types'
import { useDebounce } from '../hooks/useDebounce'

interface SearchSuggestion {
  type: 'product' | 'category' | 'recent' | 'popular'
  id: string
  text: string
  subtitle?: string
  image?: string
  price?: number
  discountPrice?: number
  stock?: number
  category?: string
}

export function PredictiveSearchBar() {
  const { supabase, selectedBranch, addToCart } = useAppContext()
  const { success: showSuccess, error: showError } = useToast()
  const navigate = useNavigate()
  
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  
  const searchRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const debouncedQuery = useDebounce(query, 300)

  // Cargar búsquedas recientes
  useEffect(() => {
    const recent = localStorage.getItem('ferreteria_recent_searches')
    if (recent) {
      setRecentSearches(JSON.parse(recent))
    }
  }, [])

  // Cerrar al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Función para resaltar coincidencias
  const highlightMatch = (text: string, searchQuery: string): string => {
    if (!searchQuery) return text
    const regex = new RegExp(`(${searchQuery})`, 'gi')
    return text.replace(regex, '<mark class="bg-yellow-200 font-semibold">$1</mark>')
  }

  // Obtener sugerencias
  const fetchSuggestions = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      // Mostrar búsquedas recientes y populares
      const suggestions: SearchSuggestion[] = []
      
      // Búsquedas recientes
      if (recentSearches.length > 0) {
        recentSearches.slice(0, 3).forEach((search, index) => {
          suggestions.push({
            type: 'recent',
            id: `recent-${index}`,
            text: search
          })
        })
      }

      // Búsquedas populares
      const popularSearches = ['Martillos', 'Pinturas', 'Tornillos', 'Taladros', 'Cables']
      popularSearches.slice(0, 3).forEach((search, index) => {
        suggestions.push({
          type: 'popular',
          id: `popular-${index}`,
          text: search,
          subtitle: 'Búsqueda popular'
        })
      })

      setSuggestions(suggestions)
      return
    }

    setLoading(true)
    try {
      const searchLower = searchQuery.toLowerCase()
      const suggestions: SearchSuggestion[] = []

      // Buscar productos
      let productsQuery = supabase
        .from('products')
        .select('*')
        .or(`name.ilike.%${searchLower}%,description.ilike.%${searchLower}%,sku.ilike.%${searchLower}%`)
        .limit(5)

      const { data: products, error: productsError } = await productsQuery

      if (!productsError && products) {
        // Si hay sucursal seleccionada, obtener stock
        for (const product of products) {
          let stock = 0
          let currentPrice = product.price

          if (selectedBranch?.id) {
            const { data: stockData } = await supabase
              .from('stock')
              .select('qty, price')
              .eq('product_id', product.id)
              .eq('branch_id', selectedBranch.id)
              .maybeSingle()

            if (stockData) {
              stock = stockData.qty || 0
              currentPrice = stockData.price || product.price
            }
          }

          suggestions.push({
            type: 'product',
            id: product.id,
            text: product.name,
            subtitle: `${product.category} • ${selectedBranch ? `Stock: ${stock}` : 'Selecciona sucursal'}`,
            image: product.images?.[0],
            price: currentPrice,
            stock,
            category: product.category
          })
        }
      }

      // Buscar categorías
      const { data: categories } = await supabase
        .from('categories')
        .select('*')
        .ilike('name', `%${searchLower}%`)
        .eq('is_active', true)
        .limit(3)

      if (categories) {
        categories.forEach(category => {
          suggestions.push({
            type: 'category',
            id: category.id,
            text: category.name,
            subtitle: 'Categoría'
          })
        })
      }

      setSuggestions(suggestions)
    } catch (error) {
      console.error('Error fetching suggestions:', error)
      showError('Error al buscar sugerencias')
    } finally {
      setLoading(false)
    }
  }, [supabase, selectedBranch, recentSearches, showError])

  // Efecto para buscar cuando cambia el query debounced
  useEffect(() => {
    if (isOpen) {
      fetchSuggestions(debouncedQuery)
    }
  }, [debouncedQuery, isOpen, fetchSuggestions])

  // Guardar búsqueda reciente
  const saveToRecentSearches = (searchTerm: string) => {
    const updated = [searchTerm, ...recentSearches.filter(s => s !== searchTerm)].slice(0, 10)
    setRecentSearches(updated)
    localStorage.setItem('ferreteria_recent_searches', JSON.stringify(updated))
  }

  // Manejar selección de sugerencia
  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    setIsOpen(false)
    
    switch (suggestion.type) {
      case 'product':
        navigate(`/producto/${suggestion.id}`)
        saveToRecentSearches(suggestion.text)
        break
      case 'category':
        navigate(`/productos?category=${encodeURIComponent(suggestion.text)}`)
        saveToRecentSearches(suggestion.text)
        break
      case 'recent':
      case 'popular':
        setQuery(suggestion.text)
        handleSearch(suggestion.text)
        break
    }
  }

  // Realizar búsqueda
  const handleSearch = (searchTerm?: string) => {
    const term = searchTerm || query
    if (term.trim()) {
      saveToRecentSearches(term)
      navigate(`/productos?search=${encodeURIComponent(term)}`)
      setIsOpen(false)
      setQuery('')
    }
  }

  // Navegación con teclado
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(prev => 
        prev < suggestions.length - 1 ? prev + 1 : prev
      )
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(prev => prev > 0 ? prev - 1 : -1)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
        handleSuggestionClick(suggestions[selectedIndex])
      } else {
        handleSearch()
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false)
      inputRef.current?.blur()
    }
  }

  // Agregar producto al carrito desde sugerencias
  const handleQuickAdd = async (suggestion: SearchSuggestion) => {
    if (!selectedBranch) {
      showError('Por favor selecciona una sucursal primero')
      return
    }

    if (suggestion.stock === 0) {
      showError('Producto sin stock en esta sucursal')
      return
    }

    // Crear objeto Product desde la sugerencia
    const product: Product = {
      id: suggestion.id,
      name: suggestion.text,
      description: '',
      price: suggestion.price || 0,
      currentPrice: suggestion.price || 0,
      category: suggestion.category || '',
      availableQty: suggestion.stock || 0,
      images: suggestion.image ? [suggestion.image] : []
    }

    await addToCart(product, 1)
    setIsOpen(false)
  }

  // Limpiar búsqueda
  const clearSearch = () => {
    setQuery('')
    setSuggestions([])
    setSelectedIndex(-1)
    inputRef.current?.focus()
  }

  return (
    <div ref={searchRef} className="relative w-full max-w-2xl">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setIsOpen(true)
            setSelectedIndex(-1)
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={selectedBranch 
            ? `Buscar en ${selectedBranch.name}...` 
            : "Buscar productos..."}
          className="w-full pl-10 pr-10 py-2.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
        />
        
        <svg 
          className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        
        {query && (
          <button
            onClick={clearSearch}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Panel de sugerencias */}
      {isOpen && (suggestions.length > 0 || loading) && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden z-50 max-h-[60vh] overflow-y-auto">
          {loading && suggestions.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
              <p className="mt-2 text-sm">Buscando...</p>
            </div>
          ) : (
            <>
              {/* Productos */}
              {suggestions.filter(s => s.type === 'product').length > 0 && (
                <div className="border-b border-gray-100">
                  <div className="px-3 py-2 bg-gray-50 text-xs font-semibold text-gray-600 uppercase">
                    Productos
                  </div>
                  {suggestions.filter(s => s.type === 'product').map((suggestion, index) => {
                    const globalIndex = suggestions.indexOf(suggestion)
                    return (
                      <div
                        key={suggestion.id}
                        className={`flex items-center justify-between px-3 py-2 hover:bg-gray-50 cursor-pointer ${
                          selectedIndex === globalIndex ? 'bg-gray-50' : ''
                        }`}
                        onClick={() => handleSuggestionClick(suggestion)}
                      >
                        <div className="flex items-center gap-3 flex-1">
                          {suggestion.image ? (
                            <img 
                              src={suggestion.image} 
                              alt={suggestion.text}
                              className="w-10 h-10 object-cover rounded"
                            />
                          ) : (
                            <div className="w-10 h-10 bg-gray-200 rounded flex items-center justify-center">
                              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                              </svg>
                            </div>
                          )}
                          
                          <div className="flex-1 min-w-0">
                            <div 
                              className="font-medium text-gray-900 truncate"
                              dangerouslySetInnerHTML={{ 
                                __html: highlightMatch(suggestion.text, query) 
                              }}
                            />
                            <div className="text-xs text-gray-500">
                              {suggestion.subtitle}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {suggestion.price && (
                            <span className="text-sm font-semibold text-gray-900">
                              S/ {suggestion.price.toFixed(2)}
                            </span>
                          )}
                          
                          {selectedBranch && suggestion.stock !== undefined && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleQuickAdd(suggestion)
                              }}
                              className={`p-1.5 rounded transition-colors ${
                                suggestion.stock > 0
                                  ? 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              }`}
                              disabled={suggestion.stock === 0}
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Categorías */}
              {suggestions.filter(s => s.type === 'category').length > 0 && (
                <div className="border-b border-gray-100">
                  <div className="px-3 py-2 bg-gray-50 text-xs font-semibold text-gray-600 uppercase">
                    Categorías
                  </div>
                  {suggestions.filter(s => s.type === 'category').map((suggestion) => {
                    const globalIndex = suggestions.indexOf(suggestion)
                    return (
                      <div
                        key={suggestion.id}
                        className={`px-3 py-2 hover:bg-gray-50 cursor-pointer flex items-center justify-between ${
                          selectedIndex === globalIndex ? 'bg-gray-50' : ''
                        }`}
                        onClick={() => handleSuggestionClick(suggestion)}
                      >
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                          </svg>
                          <span className="font-medium text-gray-900">{suggestion.text}</span>
                        </div>
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Búsquedas recientes/populares */}
              {!query && (suggestions.filter(s => s.type === 'recent' || s.type === 'popular').length > 0) && (
                <div>
                  {suggestions.filter(s => s.type === 'recent').length > 0 && (
                    <>
                      <div className="px-3 py-2 bg-gray-50 text-xs font-semibold text-gray-600 uppercase">
                        Búsquedas Recientes
                      </div>
                      {suggestions.filter(s => s.type === 'recent').map((suggestion) => {
                        const globalIndex = suggestions.indexOf(suggestion)
                        return (
                          <div
                            key={suggestion.id}
                            className={`px-3 py-2 hover:bg-gray-50 cursor-pointer flex items-center gap-2 ${
                              selectedIndex === globalIndex ? 'bg-gray-50' : ''
                            }`}
                            onClick={() => handleSuggestionClick(suggestion)}
                          >
                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="text-gray-700">{suggestion.text}</span>
                          </div>
                        )
                      })}
                    </>
                  )}

                  {suggestions.filter(s => s.type === 'popular').length > 0 && (
                    <>
                      <div className="px-3 py-2 bg-gray-50 text-xs font-semibold text-gray-600 uppercase">
                        Búsquedas Populares
                      </div>
                      {suggestions.filter(s => s.type === 'popular').map((suggestion) => {
                        const globalIndex = suggestions.indexOf(suggestion)
                        return (
                          <div
                            key={suggestion.id}
                            className={`px-3 py-2 hover:bg-gray-50 cursor-pointer flex items-center gap-2 ${
                              selectedIndex === globalIndex ? 'bg-gray-50' : ''
                            }`}
                            onClick={() => handleSuggestionClick(suggestion)}
                          >
                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                            </svg>
                            <span className="text-gray-700">{suggestion.text}</span>
                          </div>
                        )
                      })}
                    </>
                  )}
                </div>
              )}

              {/* Ver todos los resultados */}
              {query && (
                <button
                  onClick={() => handleSearch()}
                  className="w-full px-3 py-3 bg-gray-50 hover:bg-gray-100 text-left text-sm text-blue-600 font-medium transition-colors flex items-center justify-between"
                >
                  <span>Ver todos los resultados para "{query}"</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}