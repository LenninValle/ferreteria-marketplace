// src/hooks/useStockManagement.ts
import { useAppContext } from '../contexts/AppContext'

interface StockResult {
  success: boolean
  data?: any[]
  error?: string
  previousStock?: number
  newStock?: number
  message?: string
}

export function useStockManagement() {
  const { supabase, user } = useAppContext()

  // 1. OBTENER HISTORIAL DE MOVIMIENTOS
  const getStockHistory = async (productId: string | null = null, branchId: string | null = null, limit: number = 50): Promise<StockResult> => {
    try {
      let query = supabase
        .from('stock_movements')
        .select(`
          *,
          products(name),
          branches(name)
        `)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (productId) {
        query = query.eq('product_id', productId)
      }

      if (branchId) {
        query = query.eq('branch_id', branchId)
      }

      const { data, error } = await query

      if (error) {
        if (error.code === 'PGRST205' || error.message.includes('Could not find the table')) {
          console.warn('Tabla stock_movements no existe todavía')
          return { success: true, data: [] }
        }
        throw error
      }

      return { success: true, data: data || [] }
    } catch (error: any) {
      console.error('Error obteniendo historial:', error)
      return { success: false, error: error.message, data: [] }
    }
  }

  // 2. ACTUALIZAR STOCK (FUNCIÓN PRINCIPAL)
  const updateStock = async (
    productId: string, 
    branchId: string, 
    quantityChange: number, 
    movementType: string, 
    referenceId: string | null = null, 
    notes: string = ''
  ): Promise<StockResult> => {
    try {
      console.log('🔄 Actualizando stock:', { productId, branchId, quantityChange, movementType })

      // 1. Obtener stock actual
      const { data: currentStock, error: stockError } = await supabase
        .from('stock')
        .select('qty')
        .eq('product_id', productId)
        .eq('branch_id', branchId)
        .maybeSingle()

      if (stockError && stockError.code !== 'PGRST116') { // PGRST116 = no rows returned
        throw new Error(`Error al obtener stock: ${stockError.message}`)
      }

      const previousStock = currentStock?.qty || 0
      const newStock = previousStock + quantityChange

      // Validar que el stock no sea negativo
      if (newStock < 0) {
        throw new Error('No hay suficiente stock para realizar esta operación')
      }

      // 2. Actualizar o insertar en la tabla stock
      const { error: upsertError } = await supabase
        .from('stock')
        .upsert({
          product_id: productId,
          branch_id: branchId,
          qty: newStock,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'product_id,branch_id'
        })

      if (upsertError) {
        throw new Error(`Error actualizando stock: ${upsertError.message}`)
      }

      // 3. Registrar el movimiento en el historial
      const { error: movementError } = await supabase
        .from('stock_movements')
        .insert({
          product_id: productId,
          branch_id: branchId,
          movement_type: movementType,
          quantity: quantityChange,
          previous_stock: previousStock,
          new_stock: newStock,
          reference_id: referenceId,
          notes: notes,
          created_by: user?.id
        })

      if (movementError) {
        throw new Error(`Error registrando movimiento: ${movementError.message}`)
      }

      console.log('✅ Stock actualizado correctamente:', { previousStock, newStock })

      return {
        success: true,
        previousStock,
        newStock,
        message: 'Stock actualizado correctamente'
      }

    } catch (error: any) {
      console.error('💥 Error en updateStock:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // 3. VENTA DE PRODUCTOS (reduce stock)
  const sellProducts = async (productId: string, branchId: string, quantity: number, saleId: string | null = null): Promise<StockResult> => {
    return await updateStock(
      productId, 
      branchId, 
      -quantity, 
      'sale', 
      saleId,
      `Venta de ${quantity} unidades`
    )
  }

  // 4. COMPRA/INGRESO DE PRODUCTOS (aumenta stock)
  const purchaseProducts = async (productId: string, branchId: string, quantity: number, purchaseId: string | null = null): Promise<StockResult> => {
    return await updateStock(
      productId, 
      branchId, 
      quantity, 
      'purchase', 
      purchaseId,
      `Ingreso de ${quantity} unidades`
    )
  }

  // 5. AJUSTE MANUAL DE STOCK
  const adjustStock = async (productId: string, branchId: string, newQuantity: number, reason: string = ''): Promise<StockResult> => {
    try {
      // Primero obtener stock actual para calcular la diferencia
      const { data: currentStock } = await supabase
        .from('stock')
        .select('qty')
        .eq('product_id', productId)
        .eq('branch_id', branchId)
        .maybeSingle()

      const currentQty = currentStock?.qty || 0
      const quantityChange = newQuantity - currentQty

      return await updateStock(
        productId, 
        branchId, 
        quantityChange, 
        'adjustment', 
        null,
        `Ajuste manual: ${reason} (de ${currentQty} a ${newQuantity})`
      )
    } catch (error: any) {
      console.error('Error en adjustStock:', error)
      return { success: false, error: error.message }
    }
  }

  // 6. OBTENER STOCK POR SUCURSAL
  const getProductStockAcrossBranches = async (productId: string): Promise<StockResult> => {
    try {
      const { data, error } = await supabase
        .from('stock')
        .select(`
          qty,
          branches(id, name)
        `)
        .eq('product_id', productId)

      if (error) throw error

      return { success: true, data: data || [] }
    } catch (error: any) {
      console.error('Error obteniendo stock por sucursales:', error)
      return { success: false, error: error.message, data: [] }
    }
  }

  // 7. ALERTAS DE STOCK BAJO
  const getLowStockAlerts = async (minStock: number = 5): Promise<StockResult> => {
    try {
      const { data, error } = await supabase
        .from('stock')
        .select(`
          qty,
          products(id, name),
          branches(name)
        `)
        .lt('qty', minStock)

      if (error) throw error

      return { 
        success: true, 
        data: (data || []).map((item: any) => ({
          product_id: item.products?.id,
          product_name: item.products?.name,
          branch_name: item.branches?.name,
          current_stock: item.qty,
          min_stock: minStock
        }))
      }
    } catch (error: any) {
      console.error('Error getting low stock alerts:', error)
      return { success: false, error: error.message, data: [] }
    }
  }

  // 8. OBTENER TODOS LOS PRODUCTOS CON STOCK
  const getAllProductsWithStock = async (branchId: string): Promise<StockResult> => {
    try {
      const { data, error } = await supabase
        .from('stock')
        .select(`
          qty,
          products(*)
        `)
        .eq('branch_id', branchId)

      if (error) throw error

      return { success: true, data: data || [] }
    } catch (error: any) {
      console.error('Error obteniendo productos con stock:', error)
      return { success: false, error: error.message, data: [] }
    }
  }

  return {
    updateStock,
    sellProducts,
    purchaseProducts,
    adjustStock,
    getStockHistory,
    getProductStockAcrossBranches,
    getLowStockAlerts,
    getAllProductsWithStock
  }
}