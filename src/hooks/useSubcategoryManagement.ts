// src/hooks/useSubcategoryManagement.ts - VERSIÓN COMPLETA CORREGIDA ✅
import { useState, useEffect } from 'react'
import { useAppContext } from '../contexts/AppContext'

interface Subcategory {
  id: string
  category_id: string
  name: string
  slug: string
  icon: string
  display_order: number
  is_active: boolean
  created_at?: string
  categories?: {
    id: string
    name: string
    icon?: string
  }
}

interface Category {
  id: string
  name: string
  slug?: string
  icon: string // ✅ AGREGADO
  is_active: boolean // ✅ AGREGADO
  display_order?: number // ✅ AGREGADO
}

export default function useSubcategoryManagement() {
  const { supabase } = useAppContext()
  const [subcategories, setSubcategories] = useState<Subcategory[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  // Función auxiliar para generar slug
  const generateSlug = (name: string): string => {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
  }

  // Cargar subcategorías con su categoría padre
  const loadSubcategories = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('subcategories')
        .select('*, categories(id, name, icon)')
        .order('display_order', { ascending: true })

      if (error) throw error
      
      console.log('✅ Subcategorías cargadas:', data?.length, data)
      setSubcategories(data || [])
    } catch (error) {
      console.error('❌ Error cargando subcategorías:', error)
    } finally {
      setLoading(false)
    }
  }

  // Cargar categorías
  const loadCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('display_order')

      if (error) throw error
      setCategories(data || [])
    } catch (error) {
      console.error('Error cargando categorías:', error)
    }
  }

  // Crear subcategoría
  const createSubcategory = async (subcategoryData: any) => {
    try {
      console.log('📝 Creando subcategoría:', subcategoryData)
      
      // Obtener el último display_order de la categoría
      const { data: lastOrder } = await supabase
        .from('subcategories')
        .select('display_order')
        .eq('category_id', subcategoryData.category_id)
        .order('display_order', { ascending: false })
        .limit(1)

      const nextOrder = lastOrder && lastOrder.length > 0 ? lastOrder[0].display_order + 1 : 1

      // 🔥 GENERAR SLUG
      const slug = generateSlug(subcategoryData.name)
      
      console.log('🔗 Slug generado:', slug)

      const dataToInsert = {
        category_id: subcategoryData.category_id,
        name: subcategoryData.name,
        slug: slug,
        icon: subcategoryData.icon || '📦',
        display_order: nextOrder,
        is_active: true
      }

      console.log('📤 Datos a insertar:', dataToInsert)

      const { data, error } = await supabase
        .from('subcategories')
        .insert([dataToInsert])
        .select()
        .single()

      if (error) {
        console.error('❌ Error de Supabase:', error)
        throw error
      }

      console.log('✅ Subcategoría creada exitosamente:', data)
      
      // Recargar lista
      await new Promise(resolve => setTimeout(resolve, 100))
      await loadSubcategories()
      
      return { success: true, data }
    } catch (error: any) {
      console.error('❌ Error creando subcategoría:', error)
      return { success: false, error: error.message }
    }
  }

  // Actualizar subcategoría
  const updateSubcategory = async (id: string, subcategoryData: any) => {
    try {
      console.log('📝 Actualizando subcategoría:', id, subcategoryData)
      
      // 🔥 GENERAR SLUG
      const slug = generateSlug(subcategoryData.name)

      const { data, error } = await supabase
        .from('subcategories')
        .update({
          category_id: subcategoryData.category_id,
          name: subcategoryData.name,
          slug: slug,
          icon: subcategoryData.icon,
          display_order: subcategoryData.display_order,
          is_active: subcategoryData.is_active
        })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      console.log('✅ Subcategoría actualizada:', data)
      
      await new Promise(resolve => setTimeout(resolve, 100))
      await loadSubcategories()
      
      return { success: true, data }
    } catch (error: any) {
      console.error('❌ Error actualizando subcategoría:', error)
      return { success: false, error: error.message }
    }
  }

  // Eliminar subcategoría
  const deleteSubcategory = async (id: string) => {
    try {
      console.log('🗑️ Eliminando subcategoría:', id)
      
      // Verificar si hay productos usando esta subcategoría
      const { data: products, error: checkError } = await supabase
        .from('products')
        .select('id')
        .eq('subcategory_id', id)
        .limit(1)

      if (checkError) throw checkError

      if (products && products.length > 0) {
        console.log('⚠️ No se puede eliminar: hay productos asociados')
        return { 
          success: false, 
          error: 'No se puede eliminar: hay productos asociados a esta subcategoría' 
        }
      }

      const { error } = await supabase
        .from('subcategories')
        .delete()
        .eq('id', id)

      if (error) throw error

      console.log('✅ Subcategoría eliminada')
      
      await new Promise(resolve => setTimeout(resolve, 100))
      await loadSubcategories()
      
      return { success: true }
    } catch (error: any) {
      console.error('❌ Error eliminando subcategoría:', error)
      return { success: false, error: error.message }
    }
  }

  // Cambiar orden de subcategoría
  const updateOrder = async (id: string, newOrder: number) => {
    try {
      const { error } = await supabase
        .from('subcategories')
        .update({ display_order: newOrder })
        .eq('id', id)

      if (error) throw error

      await loadSubcategories()
      return { success: true }
    } catch (error: any) {
      console.error('Error actualizando orden:', error)
      return { success: false, error: error.message }
    }
  }

  // Cargar datos al montar
  useEffect(() => {
    loadSubcategories()
    loadCategories()
  }, [])

  return {
    subcategories,
    categories,
    loading,
    createSubcategory,
    updateSubcategory,
    deleteSubcategory,
    updateOrder,
    refreshSubcategories: loadSubcategories
  }
}