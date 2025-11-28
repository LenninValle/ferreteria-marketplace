// src/hooks/useProductManagement.ts
import { useState, useEffect } from 'react'
import useProductCRUD from './useProductCRUD' // ✅ Sin llaves
import { useAppContext } from '../contexts/AppContext'

interface Product {
  id: string
  name: string
  description: string
  price: number
  stock?: number
  category: string
  subcategory_id?: string  // ← AGREGADO
  image_url?: string
  created_at?: string
}

interface Category {
  id: string
  name: string
  slug: string
}

export default function useProductManagement() {
  const { supabase } = useAppContext()
  const crud = useProductCRUD()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  // Cargar productos
  const loadProducts = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setProducts(data || [])
    } catch (error) {
      console.error('Error cargando productos:', error)
    } finally {
      setLoading(false)
    }
  }

  // Cargar categorías desde la tabla categories
  const loadCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('display_order')

      if (error) throw error
      
      const cats = (data || []).map(cat => ({
        id: cat.id,
        name: cat.name,
        slug: cat.slug
      }))
      setCategories(cats)
    } catch (error) {
      console.error('Error cargando categorías:', error)
      setCategories([])
    }
  }

  // Crear producto adaptado
  const createProduct = async (productData: any) => {
    try {
      // 1. Crear el producto
      const { data: newProduct, error: productError } = await supabase
        .from('products')
        .insert({
          name: productData.name,
          description: productData.description || '',
          price: productData.price,
          category: productData.category,
          subcategory_id: productData.subcategory_id || null,  // ← AGREGADO
          images: productData.image_url ? [productData.image_url] : []
        })
        .select()
        .single()

      if (productError) {
        console.error('Error creando producto:', productError)
        return { success: false, error: productError.message }
      }

      // 2. Obtener todas las sucursales activas
      const { data: branches, error: branchError } = await supabase
        .from('branches')
        .select('id')
        .eq('is_active', true)

      if (branchError) {
        console.error('Error obteniendo sucursales:', branchError)
        // Continuar aunque no se puedan crear los stocks
      }

      // 3. Crear registros de stock en 0 para cada sucursal
      if (branches && branches.length > 0) {
        const stockRecords = branches.map(branch => ({
          product_id: newProduct.id,
          branch_id: branch.id,
          qty: 0,
          price: 0
        }))

        const { error: stockError } = await supabase
          .from('stock')
          .insert(stockRecords)

        if (stockError) {
          console.warn('Error inicializando stock:', stockError)
          // No fallar si no se puede crear el stock, el producto ya fue creado
        }
      }

      await loadProducts() // Recargar lista
      return { success: true, data: newProduct }
      
    } catch (error: any) {
      console.error('Error:', error)
      return { success: false, error: error.message }
    }
  }

  // Actualizar producto adaptado
  const updateProduct = async (id: string, productData: any) => {
    // ✅ Actualizar directamente en la BD con todos los campos
    try {
      const { data, error } = await supabase
        .from('products')
        .update({
          name: productData.name,
          description: productData.description,
          price: productData.price,
          category: productData.category,
          subcategory_id: productData.subcategory_id || null,  // ← AGREGADO
          images: productData.image_url ? [productData.image_url] : []
        })
        .eq('id', id)
        .select()
        .single()

      if (error) {
        console.error('Error actualizando:', error)
        return { success: false, error: error.message }
      }

      await loadProducts() // Recargar lista
      return { success: true, data }
      
    } catch (error: any) {
      console.error('Error:', error)
      return { success: false, error: error.message }
    }
  }

  // Eliminar producto
  const deleteProduct = async (id: string) => {
    const result = await crud.deleteProduct(id)
    
    if (result.success) {
      await loadProducts() // Recargar lista
    }

    return result
  }

  // Cargar datos al montar
  useEffect(() => {
    loadProducts()
    loadCategories()
  }, [])

  return {
    products,
    categories,
    loading,
    createProduct,
    updateProduct,
    deleteProduct,
    refreshProducts: loadProducts
  }
}