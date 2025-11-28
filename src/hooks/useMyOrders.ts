// src/hooks/useMyOrders.ts
import { useState, useEffect } from 'react'
import { useAppContext } from '../contexts/AppContext'

interface Order {
  id: string
  branch_id: string
  total: number
  status: string
  created_at: string
  branches?: {
    name: string
    address: string
  }
}

interface OrderItem {
  id: string
  product_id: string
  quantity: number
  unit_price: number
  subtotal: number
  products?: {
    name: string
    sku: string
    category: string
  }
}

export function useMyOrders() {
  const { supabase, user } = useAppContext()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadOrders = async () => {
    if (!user) {
      setOrders([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const { data, error: fetchError } = await supabase
        .from('orders')
        .select(`
          *,
          branches(name, address)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (fetchError) {
        throw fetchError
      }

      setOrders(data || [])
    } catch (err) {
      console.error('Error cargando órdenes:', err)
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  const loadOrderItems = async (orderId: string): Promise<OrderItem[]> => {
    try {
      const { data, error } = await supabase
        .from('order_items')
        .select(`
          *,
          products(name, sku, category)
        `)
        .eq('order_id', orderId)

      if (error) throw error

      return data || []
    } catch (err) {
      console.error('Error cargando items:', err)
      return []
    }
  }

  useEffect(() => {
    loadOrders()
  }, [user?.id])

  return {
    orders,
    loading,
    error,
    loadOrders,
    loadOrderItems
  }
}