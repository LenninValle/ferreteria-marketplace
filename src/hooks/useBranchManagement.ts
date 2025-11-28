// src/hooks/useBranchManagement.ts
import { useState, useEffect } from 'react'
import { useAppContext } from '../contexts/AppContext'
import { Branch } from '../types'

export default function useBranchManagement() {
  const { supabase } = useAppContext()
  const [branches, setBranches] = useState<Branch[]>([])
  const [loading, setLoading] = useState(true)

  // Cargar sucursales
  const loadBranches = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('branches')
        .select('*')
        .order('name')

      if (error) throw error
      setBranches(data || [])
    } catch (error) {
      console.error('Error cargando sucursales:', error)
    } finally {
      setLoading(false)
    }
  }

  // Crear sucursal
  const createBranch = async (branchData: Partial<Branch>) => {
    try {
      const { data, error } = await supabase
        .from('branches')
        .insert({
          name: branchData.name,
          address: branchData.address,
          district: branchData.district,
          phone: branchData.phone,
          email: branchData.email,
          latitude: branchData.latitude,
          longitude: branchData.longitude,
          is_active: branchData.is_active ?? true,
          opening_time: branchData.opening_time,
          closing_time: branchData.closing_time,
          working_days: branchData.working_days || [],
          has_delivery: branchData.has_delivery ?? false,
          delivery_cost: branchData.delivery_cost || 0,
          delivery_radius_km: branchData.delivery_radius_km,
          image_url: branchData.image_url
        })
        .select()
        .single()

      if (error) {
        console.error('Error creando sucursal:', error)
        return { success: false, error: error.message }
      }

      await loadBranches()
      return { success: true, data }
    } catch (error: any) {
      console.error('Error:', error)
      return { success: false, error: error.message }
    }
  }

  // Actualizar sucursal
  const updateBranch = async (id: string, branchData: Partial<Branch>) => {
    try {
      const { data, error } = await supabase
        .from('branches')
        .update({
          name: branchData.name,
          address: branchData.address,
          district: branchData.district,
          phone: branchData.phone,
          email: branchData.email,
          latitude: branchData.latitude,
          longitude: branchData.longitude,
          is_active: branchData.is_active,
          opening_time: branchData.opening_time,
          closing_time: branchData.closing_time,
          working_days: branchData.working_days,
          has_delivery: branchData.has_delivery,
          delivery_cost: branchData.delivery_cost,
          delivery_radius_km: branchData.delivery_radius_km,
          image_url: branchData.image_url
        })
        .eq('id', id)
        .select()
        .single()

      if (error) {
        console.error('Error actualizando sucursal:', error)
        return { success: false, error: error.message }
      }

      await loadBranches()
      return { success: true, data }
    } catch (error: any) {
      console.error('Error:', error)
      return { success: false, error: error.message }
    }
  }

  // Eliminar sucursal
  const deleteBranch = async (id: string) => {
    try {
      // Verificar si hay stock asociado
      const { data: stockData, error: stockError } = await supabase
        .from('stock')
        .select('qty')
        .eq('branch_id', id)
        .gt('qty', 0)

      if (stockError) {
        console.error('Error verificando stock:', stockError)
      }

      if (stockData && stockData.length > 0) {
        return {
          success: false,
          error: 'No se puede eliminar. La sucursal tiene productos con stock. Primero ajusta el stock a 0.'
        }
      }

      // Eliminar registros de stock
      const { error: deleteStockError } = await supabase
        .from('stock')
        .delete()
        .eq('branch_id', id)

      if (deleteStockError) {
        console.warn('Error eliminando stock:', deleteStockError)
      }

      // Eliminar sucursal
      const { error } = await supabase
        .from('branches')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Error eliminando sucursal:', error)
        return { success: false, error: error.message }
      }

      await loadBranches()
      return { success: true }
    } catch (error: any) {
      console.error('Error:', error)
      return { success: false, error: error.message }
    }
  }

  // Activar/Desactivar sucursal
  const toggleBranchStatus = async (id: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('branches')
        .update({ is_active: isActive })
        .eq('id', id)

      if (error) throw error

      await loadBranches()
      return { success: true }
    } catch (error: any) {
      console.error('Error:', error)
      return { success: false, error: error.message }
    }
  }

  useEffect(() => {
    loadBranches()
  }, [])

  return {
    branches,
    loading,
    createBranch,
    updateBranch,
    deleteBranch,
    toggleBranchStatus,
    refreshBranches: loadBranches
  }
}