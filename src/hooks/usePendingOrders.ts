// hooks/usePendingOrders.ts - Hook para contar órdenes pendientes
import { useState, useEffect } from 'react'
import { useAppContext } from '../contexts/AppContext'

export const usePendingOrders = () => {
    const { supabase, selectedBranch } = useAppContext()
    const [pendingCount, setPendingCount] = useState(0)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!selectedBranch) {
            setPendingCount(0)
            setLoading(false)
            return
        }

        const fetchPendingOrders = async () => {
            try {
                const { data, error } = await supabase
                    .from('orders')
                    .select('id', { count: 'exact', head: true })
                    .eq('branch_id', selectedBranch.id)
                    .eq('status', 'pending')

                if (error) {
                    console.error('Error fetching pending orders:', error)
                    setPendingCount(0)
                } else {
                    setPendingCount(data?.length || 0)
                }
            } catch (error) {
                console.error('Error:', error)
                setPendingCount(0)
            } finally {
                setLoading(false)
            }
        }

        // Fetch inicial
        fetchPendingOrders()

        // Actualizar cada 30 segundos
        const interval = setInterval(fetchPendingOrders, 30000)

        return () => clearInterval(interval)
    }, [supabase, selectedBranch])

    return { pendingCount, loading }
}
