// src/hooks/useProducts.ts - VERSIÓN CORREGIDA CON CATEGORÍAS COMPLETAS
import { useState, useEffect, useCallback, useMemo } from 'react'
import { useAppContext } from '../contexts/AppContext'
import { Product, Category } from '../types'

interface UseProductsReturn {
  products: Product[]
  loading: boolean
  error: string | null
  usingFallback: boolean
  refetch: () => void
  filteredProducts: Product[]
  categories: Category[]
}

interface StockItem {
  product_id: string
  qty: number
  price: number
}

export function useProducts(searchTerm: string = '', category: string = ''): UseProductsReturn {
  const { supabase, selectedBranch } = useAppContext()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [usingFallback, setUsingFallback] = useState(false)

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      setUsingFallback(false)
      
      console.log('🔄 Intentando cargar productos desde Supabase...')

      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Timeout: Supabase no respondió')), 8000)
      )

      // Cargar productos SIEMPRE
      const productsPromise = supabase
        .from('products')
        .select('*')
        .order('name')

      // Cargar stock SOLO si hay sucursal
      let stockPromise = null
      if (selectedBranch?.id) {
        stockPromise = supabase
          .from('stock')
          .select('product_id, qty, price')
          .eq('branch_id', selectedBranch.id)
      }

      const productsResult = await Promise.race([
        productsPromise,
        timeoutPromise
      ]) as any

      if (productsResult.error) throw productsResult.error

      // Obtener stock si hay sucursal
      let stockMap = new Map<string, StockItem>()
      if (stockPromise) {
        const stockResult = await stockPromise
        if (!stockResult.error) {
          stockResult.data?.forEach((item: StockItem) => {
            stockMap.set(item.product_id, item)
          })
        }
      }

      const processedProducts: Product[] = (productsResult.data || []).map((product: any) => {
        const stock = stockMap.get(product.id)
        
        return {
          id: product.id,
          name: product.name,
          description: product.description || '',
          price: product.price || 0,
          currentPrice: stock?.price || product.price || 0,
          category: product.category || 'Sin categoría',
          subcategory_id: product.subcategory_id,
          sku: product.sku,
          images: product.images || [],
          availableQty: selectedBranch?.id ? (stock?.qty || 0) : 0,
          created_at: product.created_at,
          updated_at: product.updated_at
        }
      })

      console.log('✅ Productos cargados desde Supabase:', processedProducts.length)
      console.log('📍 Sucursal seleccionada:', selectedBranch?.name || 'ninguna')
      setProducts(processedProducts)

    } catch (err) {
      console.error('💥 Error cargando desde Supabase:', err)
      setError(err instanceof Error ? err.message : 'Error desconocido')
      setUsingFallback(true)
      
      // Usar datos de respaldo
      const fallbackProducts = getFallbackProducts()
      setProducts(fallbackProducts)
    } finally {
      setLoading(false)
    }
  }, [supabase, selectedBranch?.id])

  const getFallbackProducts = (): Product[] => {
    return [
      {
        id: '8dec823e-842d-4920-bfca-4dff194922ea',
        name: 'Martillo Profesional',
        description: 'Martillo de acero forjado con mango de fibra de vidrio',
        price: 25.99,
        currentPrice: 25.99,
        availableQty: selectedBranch?.id ? 18 : 0,
        category: 'Herramientas',
        images: [],
        sku: 'MART-001'
      },
      {
        id: '7e228205-ead5-4f17-9ad6-64e066ace97e',
        name: 'Destornillador Phillips', 
        description: 'Juego de destornilladores profesionales con puntas intercambiables',
        price: 15.50,
        currentPrice: 15.50,
        availableQty: 0,
        category: 'Herramientas',
        images: [],
        sku: 'DEST-002'
      },
      {
        id: 'af36ce97-4412-4164-ba6e-9191f2bd891f',
        name: 'Pintura Blanca 1L',
        description: 'Pintura látex blanca para interior, alta cobertura y durabilidad',
        price: 12.75,
        currentPrice: 12.75,
        availableQty: selectedBranch?.id ? 20 : 0,
        category: 'Pinturas',
        images: [],
        sku: 'PINT-003'
      },
      {
        id: '13eba5db-0ab4-480d-9c2e-ca2795fe4056',
        name: 'Interruptor diferencial 2x40A Bticino',
        description: 'Interruptor de seguridad eléctrica para protección de circuitos',
        price: 189.00,
        currentPrice: 189.00,
        availableQty: selectedBranch?.id ? 20 : 0,
        category: 'Eléctricos',
        images: [],
        sku: 'ELEC-004'
      }
    ]
  }

  // Cargar productos SIEMPRE, sin importar si hay sucursal
  useEffect(() => {
    fetchProducts()
  }, [selectedBranch?.id, fetchProducts])

  const filteredProducts = useMemo(() => {
    if (!searchTerm && !category) {
      return products
    }

    return products.filter(product => {
      const matchesSearch = searchTerm 
        ? product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (product.sku && product.sku.toLowerCase().includes(searchTerm.toLowerCase()))
        : true

      const matchesCategory = category 
        ? product.category === category
        : true

      return matchesSearch && matchesCategory
    })
  }, [products, searchTerm, category])

  // Cargar categorías completas
  const [categories, setCategories] = useState<Category[]>([])

  // Cargar categorías desde la tabla
  useEffect(() => {
    const loadCategories = async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('display_order')

      if (!error && data) {
        setCategories(data)
      } else {
        // Fallback: extraer de productos
        const uniqueCategories = new Set(products.map(product => product.category).filter(Boolean))
        const fallbackCategories = Array.from(uniqueCategories).map((name, index) => ({
          id: `fallback-${index}`,
          name: name,
          slug: name.toLowerCase().replace(/\s+/g, '-'),
          icon: '📦'
        }))
        setCategories(fallbackCategories)
      }
    }
    loadCategories()
  }, [supabase, products])

  const refetch = useCallback(() => {
    fetchProducts()
  }, [fetchProducts])

  return {
    products,
    loading,
    error,
    usingFallback,
    refetch,
    filteredProducts,
    categories
  }
}

// Hook simplificado para uso básico
export function useProductSearch() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  
  const { filteredProducts, categories, ...rest } = useProducts(searchTerm, selectedCategory)

  return {
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    products: filteredProducts,
    categories,
    loading: rest.loading,
    error: rest.error,
    usingFallback: rest.usingFallback,
    refetch: rest.refetch
  }
}