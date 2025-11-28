// src/hooks/useProductCRUD.ts - CRUD COMPLETO DE PRODUCTOS ✅
import { useState } from 'react'
import { useAppContext } from '../contexts/AppContext'

interface ProductFormData {
  name: string
  description: string
  price: number
  category: string
  sku: string
  images: string[]
}

interface CRUDResult {
  success: boolean
  data?: any
  error?: string
}

// ✅ CAMBIADO: export default function
export default function useProductCRUD() {
  const { supabase } = useAppContext()
  const [loading, setLoading] = useState(false)

  // CREAR PRODUCTO
  const createProduct = async (productData: ProductFormData): Promise<CRUDResult> => {
    try {
      setLoading(true)

      // Validaciones básicas
      if (!productData.name.trim()) {
        return { success: false, error: 'El nombre es requerido' }
      }

      if (productData.price <= 0) {
        return { success: false, error: 'El precio debe ser mayor a 0' }
      }

      // Crear producto
      const { data, error } = await supabase
        .from('products')
        .insert({
          name: productData.name.trim(),
          description: productData.description.trim(),
          price: productData.price,
          category: productData.category.trim() || 'Sin categoría',
          sku: productData.sku.trim() || null,
          images: productData.images || []
        })
        .select()
        .single()

      if (error) {
        console.error('Error creando producto:', error)
        return { success: false, error: error.message }
      }

      return { success: true, data }

    } catch (error: any) {
      console.error('Error:', error)
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  // ACTUALIZAR PRODUCTO
  const updateProduct = async (productId: string, productData: Partial<ProductFormData>): Promise<CRUDResult> => {
    try {
      setLoading(true)

      // Validaciones
      if (productData.name !== undefined && !productData.name.trim()) {
        return { success: false, error: 'El nombre es requerido' }
      }

      if (productData.price !== undefined && productData.price <= 0) {
        return { success: false, error: 'El precio debe ser mayor a 0' }
      }

      // Preparar datos para actualizar
      const updateData: any = {
        //updated_at: new Date().toISOString()
      }

      if (productData.name !== undefined) updateData.name = productData.name.trim()
      if (productData.description !== undefined) updateData.description = productData.description.trim()
      if (productData.price !== undefined) updateData.price = productData.price
      if (productData.category !== undefined) updateData.category = productData.category.trim()
      if (productData.sku !== undefined) updateData.sku = productData.sku.trim() || null
      if (productData.images !== undefined) updateData.images = productData.images

      const { data, error } = await supabase
        .from('products')
        .update(updateData)
        .eq('id', productId)
        .select()
        .single()

      if (error) {
        console.error('Error actualizando producto:', error)
        return { success: false, error: error.message }
      }

      return { success: true, data }

    } catch (error: any) {
      console.error('Error:', error)
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  // ELIMINAR PRODUCTO
  const deleteProduct = async (productId: string): Promise<CRUDResult> => {
    try {
      setLoading(true)

      // Verificar si hay stock del producto en alguna sucursal
      const { data: stockData, error: stockError } = await supabase
        .from('stock')
        .select('qty, branches(name)')
        .eq('product_id', productId)
        .gt('qty', 0)

      if (stockError) {
        console.error('Error verificando stock:', stockError)
      }

      if (stockData && stockData.length > 0) {
        const branchNames = stockData.map((s: any) => s.branches?.name).join(', ')
        return { 
          success: false, 
          error: `No se puede eliminar. El producto tiene stock en: ${branchNames}. Primero ajusta el stock a 0.` 
        }
      }

      // Eliminar registros de stock (aunque estén en 0)
      const { error: deleteStockError } = await supabase
        .from('stock')
        .delete()
        .eq('product_id', productId)

      if (deleteStockError) {
        console.warn('Error eliminando stock:', deleteStockError)
      }

      // Eliminar producto
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId)

      if (error) {
        console.error('Error eliminando producto:', error)
        return { success: false, error: error.message }
      }

      return { success: true }

    } catch (error: any) {
      console.error('Error:', error)
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  // SUBIR IMAGEN
  const uploadImage = async (file: File, productId?: string): Promise<CRUDResult> => {
    try {
      setLoading(true)

      // Validar tipo de archivo
      if (!file.type.startsWith('image/')) {
        return { success: false, error: 'El archivo debe ser una imagen' }
      }

      // Validar tamaño (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        return { success: false, error: 'La imagen no debe superar los 5MB' }
      }

      // Generar nombre único
      const timestamp = Date.now()
      const randomString = Math.random().toString(36).substring(7)
      const fileExtension = file.name.split('.').pop()
      const fileName = `${productId || 'temp'}_${timestamp}_${randomString}.${fileExtension}`

      // Subir a Supabase Storage
      const { error } = await supabase.storage
        .from('product-images')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (error) {
        console.error('Error subiendo imagen:', error)
        return { success: false, error: error.message }
      }

      // Obtener URL pública
      const { data: publicUrlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(fileName)

      return { 
        success: true, 
        data: {
          path: fileName,
          url: publicUrlData.publicUrl
        }
      }

    } catch (error: any) {
      console.error('Error:', error)
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  // ELIMINAR IMAGEN
  const deleteImage = async (imagePath: string): Promise<CRUDResult> => {
    try {
      setLoading(true)

      // Extraer el nombre del archivo de la URL
      const fileName = imagePath.split('/').pop() || imagePath

      const { error } = await supabase.storage
        .from('product-images')
        .remove([fileName])

      if (error) {
        console.error('Error eliminando imagen:', error)
        return { success: false, error: error.message }
      }

      return { success: true }

    } catch (error: any) {
      console.error('Error:', error)
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  // OBTENER CATEGORÍAS ÚNICAS
  const getCategories = async (): Promise<CRUDResult> => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('category')

      if (error) {
        console.error('Error obteniendo categorías:', error)
        return { success: false, error: error.message, data: [] }
      }

      // Obtener categorías únicas
      const categories = [...new Set(data.map((p: any) => p.category).filter(Boolean))]
      
      return { success: true, data: categories.sort() }

    } catch (error: any) {
      console.error('Error:', error)
      return { success: false, error: error.message, data: [] }
    }
  }

  // BUSCAR PRODUCTOS
  const searchProducts = async (query: string): Promise<CRUDResult> => {
    try {
      setLoading(true)

      const { data, error } = await supabase
        .from('products')
        .select('*')
        .or(`name.ilike.%${query}%,sku.ilike.%${query}%,category.ilike.%${query}%`)
        .order('name')

      if (error) {
        console.error('Error buscando productos:', error)
        return { success: false, error: error.message, data: [] }
      }

      return { success: true, data: data || [] }

    } catch (error: any) {
      console.error('Error:', error)
      return { success: false, error: error.message, data: [] }
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    createProduct,
    updateProduct,
    deleteProduct,
    uploadImage,
    deleteImage,
    getCategories,
    searchProducts
  }
}