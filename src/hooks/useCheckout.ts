// src/hooks/useCheckout.ts - CON SOPORTE DE DELIVERY ✅
import { useState } from 'react'
import { useAppContext } from '../contexts/AppContext'

interface CustomerData {
  fullName: string
  phone: string
  dni: string
  address: string
  city: string
  district: string
  notes: string
  paymentMethod: 'cash' | 'card' | 'transfer'
  deliveryType: 'pickup' | 'home'
}

interface CheckoutResult {
  success: boolean
  orderId?: string
  error?: string
}

export function useCheckout() {
  const { supabase, user, selectedBranch, cart, clearCart } = useAppContext()
  const [processing, setProcessing] = useState(false)

  const processCheckout = async (customerData: CustomerData): Promise<CheckoutResult> => {
    if (!user || !selectedBranch || cart.length === 0) {
      return { success: false, error: 'Faltan datos para procesar la orden' }
    }

    // Validar delivery si es tipo 'home'
    if (customerData.deliveryType === 'home' && !selectedBranch.has_delivery) {
      return { 
        success: false, 
        error: 'La sucursal seleccionada no cuenta con servicio de delivery' 
      }
    }

    setProcessing(true)

    try {
      console.log('🔄 Iniciando proceso de checkout...')
      console.log('📦 Tipo de entrega:', customerData.deliveryType)

      // 1. Validar stock disponible
      for (const item of cart) {
        const { data: stockData, error: stockError } = await supabase
          .from('stock')
          .select('qty')
          .eq('branch_id', selectedBranch.id)
          .eq('product_id', item.product.id)
          .single()

        if (stockError || !stockData) {
          return { 
            success: false, 
            error: `Producto "${item.product.name}" no disponible en esta sucursal` 
          }
        }

        if (stockData.qty < item.qty) {
          return { 
            success: false, 
            error: `Stock insuficiente para "${item.product.name}". Disponible: ${stockData.qty}` 
          }
        }
      }

      console.log('✅ Validación de stock completada')

      // 2. Calcular totales
      const subtotal = cart.reduce((sum, item) => sum + (item.product.currentPrice * item.qty), 0)
      const igv = subtotal * 0.18
      
      // Calcular costo de delivery
      const deliveryCost = customerData.deliveryType === 'home' && selectedBranch.has_delivery
        ? selectedBranch.delivery_cost
        : 0
      
      const total = subtotal + igv + deliveryCost

      console.log('💰 Totales calculados:', { subtotal, igv, deliveryCost, total })

      // 3. Crear orden con datos según tipo de entrega
      const orderData: any = {
        user_id: user.id,
        branch_id: selectedBranch.id,
        total: total,
        subtotal: subtotal,
        tax: igv,
        status: 'pending',
        
        // Datos del cliente (siempre requeridos)
        customer_name: customerData.fullName,
        customer_phone: customerData.phone,
        payment_method: customerData.paymentMethod,
        notes: customerData.notes || null,
        
        // Nuevos campos de delivery
        delivery_type: customerData.deliveryType,
        delivery_cost: deliveryCost
      }

      // Agregar campos específicos según tipo de entrega
      if (customerData.deliveryType === 'home') {
        orderData.customer_address = customerData.address
        orderData.customer_city = customerData.city
        orderData.customer_district = customerData.district
      } else if (customerData.deliveryType === 'pickup') {
        orderData.customer_dni = customerData.dni
      }

      console.log('📝 Creando orden...')

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert(orderData)
        .select()
        .single()

      if (orderError || !order) {
        console.error('Error creando orden:', orderError)
        throw new Error('Error creando orden: ' + orderError?.message)
      }

      console.log('✅ Orden creada:', order.id)

      // 4. Crear items de la orden
      const orderItems = cart.map(item => ({
        order_id: order.id,
        product_id: item.product.id,
        quantity: item.qty,
        unit_price: item.product.currentPrice,
        subtotal: item.product.currentPrice * item.qty
      }))

      console.log('📦 Creando items de orden...')

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems)

      if (itemsError) {
        console.error('Error creando items:', itemsError)
        throw new Error('Error creando items de orden: ' + itemsError.message)
      }

      console.log('✅ Items de orden creados')

      // 5. Actualizar stock y crear movimientos
      console.log('📊 Actualizando stock...')

      for (const item of cart) {
        // Obtener stock actual
        const { data: currentStock } = await supabase
          .from('stock')
          .select('qty')
          .eq('branch_id', selectedBranch.id)
          .eq('product_id', item.product.id)
          .single()

        const previousQty = currentStock?.qty || 0
        const newQty = previousQty - item.qty

        // Actualizar stock
        const { error: stockUpdateError } = await supabase
          .from('stock')
          .update({ 
            qty: newQty,
            updated_at: new Date().toISOString()
          })
          .eq('branch_id', selectedBranch.id)
          .eq('product_id', item.product.id)

        if (stockUpdateError) {
          console.error('Error actualizando stock:', stockUpdateError)
          throw new Error(`Error actualizando stock de "${item.product.name}"`)
        }

        // Crear movimiento de stock
        const movementNote = customerData.deliveryType === 'pickup'
          ? `Venta - Retiro en tienda - Orden #${order.id.substring(0, 8)} - ${customerData.fullName}`
          : `Venta - Delivery - Orden #${order.id.substring(0, 8)} - ${customerData.fullName}`

        const { error: movementError } = await supabase
          .from('stock_movements')
          .insert({
            product_id: item.product.id,
            branch_id: selectedBranch.id,
            movement_type: 'sale',
            quantity: -item.qty,
            previous_stock: previousQty,
            new_stock: newQty,
            reference_id: order.id,
            notes: movementNote,
            created_by: user.id
          })

        if (movementError) {
          console.error('Error creando movimiento:', movementError)
        }
      }

      console.log('✅ Stock actualizado correctamente')

      // 6. Limpiar carrito
      clearCart()

      console.log('🎉 Checkout completado exitosamente!')

      return { success: true, orderId: order.id }

    } catch (error) {
      console.error('💥 Error en checkout:', error)
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Error desconocido procesando el pedido' 
      }
    } finally {
      setProcessing(false)
    }
  }
  return { processCheckout, processing }
}