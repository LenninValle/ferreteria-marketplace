// src/hooks/useRecentlyViewed.ts - CON SINCRONIZACIÓN POR USUARIO
import { useEffect, useState } from 'react'
import { Product } from '../types'
import { useAppContext } from '../contexts/AppContext'

const STORAGE_KEY_GUEST = 'ferreteria_recently_viewed_guest'
const MAX_ITEMS = 20

interface ViewedProduct {
  product: Product
  viewedAt: string
  viewCount: number
}

export function useRecentlyViewed() {
  const { user, supabase } = useAppContext()
  const [recentProducts, setRecentProducts] = useState<ViewedProduct[]>([])
  const [syncing, setSyncing] = useState(false)

  const getStorageKey = () => {
    return user?.id ? `ferreteria_recently_viewed_${user.id}` : STORAGE_KEY_GUEST
  }

  useEffect(() => {
    loadRecentlyViewed()
  }, [user?.id])

  useEffect(() => {
    if (user?.id) {
      syncWithBackend()
    }
  }, [user?.id])

  const loadRecentlyViewed = () => {
    try {
      const storageKey = getStorageKey()
      const stored = localStorage.getItem(storageKey)
      
      if (stored) {
        const products: ViewedProduct[] = JSON.parse(stored)
        const thirtyDaysAgo = new Date()
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
        
        const filtered = products.filter(item => {
          const viewedDate = new Date(item.viewedAt)
          return viewedDate > thirtyDaysAgo
        })
        
        setRecentProducts(filtered)
        
        if (filtered.length !== products.length) {
          localStorage.setItem(storageKey, JSON.stringify(filtered))
        }
      }
    } catch (error) {
      console.error('Error loading recently viewed:', error)
    }
  }

  const syncWithBackend = async () => {
    if (!user?.id) return
    
    setSyncing(true)
    try {
      const { data: backendData } = await supabase
        .from('user_recently_viewed')
        .select('*')
        .eq('user_id', user.id)
        .order('viewed_at', { ascending: false })
        .limit(MAX_ITEMS)

      const guestData = localStorage.getItem(STORAGE_KEY_GUEST)
      const localProducts: ViewedProduct[] = guestData ? JSON.parse(guestData) : []

      const backendProducts = backendData?.map(item => ({
        product: item.product_data,
        viewedAt: item.viewed_at,
        viewCount: item.view_count
      })) || []

      const merged = mergeHistories(backendProducts, localProducts)

      const userStorageKey = `ferreteria_recently_viewed_${user.id}`
      localStorage.setItem(userStorageKey, JSON.stringify(merged))
      setRecentProducts(merged)

      if (localProducts.length > 0) {
        localStorage.removeItem(STORAGE_KEY_GUEST)
      }

      for (const item of merged.slice(0, MAX_ITEMS)) {
        await supabase
          .from('user_recently_viewed')
          .upsert({
            user_id: user.id,
            product_id: item.product.id,
            product_data: item.product,
            viewed_at: item.viewedAt,
            view_count: item.viewCount
          }, {
            onConflict: 'user_id,product_id'
          })
      }

    } catch (error) {
      console.error('Error syncing with backend:', error)
    } finally {
      setSyncing(false)
    }
  }

  const mergeHistories = (backendItems: ViewedProduct[], localItems: ViewedProduct[]): ViewedProduct[] => {
    const productMap = new Map<string, ViewedProduct>()

    const allItems = [...backendItems, ...localItems]
    
    allItems.forEach(item => {
      const existing = productMap.get(item.product.id)
      if (!existing) {
        productMap.set(item.product.id, item)
      } else {
        const itemDate = new Date(item.viewedAt).getTime()
        const existingDate = new Date(existing.viewedAt).getTime()
        const newer = itemDate > existingDate ? item : existing
        
        productMap.set(item.product.id, {
          ...newer,
          viewCount: existing.viewCount + item.viewCount
        })
      }
    })

    return Array.from(productMap.values())
      .sort((a, b) => new Date(b.viewedAt).getTime() - new Date(a.viewedAt).getTime())
      .slice(0, MAX_ITEMS)
  }

  const addView = async (product: Product) => {
    try {
      const storageKey = getStorageKey()
      const stored = localStorage.getItem(storageKey)
      let products: ViewedProduct[] = stored ? JSON.parse(stored) : []
      
      const existingIndex = products.findIndex(item => item.product.id === product.id)
      
      if (existingIndex >= 0) {
        products[existingIndex].viewedAt = new Date().toISOString()
        products[existingIndex].viewCount += 1
        const item = products.splice(existingIndex, 1)[0]
        products.unshift(item)
      } else {
        products.unshift({
          product,
          viewedAt: new Date().toISOString(),
          viewCount: 1
        })
      }
      
      if (products.length > MAX_ITEMS) {
        products = products.slice(0, MAX_ITEMS)
      }
      
      localStorage.setItem(storageKey, JSON.stringify(products))
      setRecentProducts(products)

      if (user?.id) {
        await supabase
          .from('user_recently_viewed')
          .upsert({
            user_id: user.id,
            product_id: product.id,
            product_data: product,
            viewed_at: new Date().toISOString(),
            view_count: products.find(p => p.product.id === product.id)?.viewCount || 1
          }, {
            onConflict: 'user_id,product_id'
          })
      }
    } catch (error) {
      console.error('Error adding view:', error)
    }
  }

  const removeView = async (productId: string) => {
    try {
      const storageKey = getStorageKey()
      const filtered = recentProducts.filter(item => item.product.id !== productId)
      localStorage.setItem(storageKey, JSON.stringify(filtered))
      setRecentProducts(filtered)

      if (user?.id) {
        await supabase
          .from('user_recently_viewed')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', productId)
      }
    } catch (error) {
      console.error('Error removing view:', error)
    }
  }

  const clearHistory = async () => {
    try {
      const storageKey = getStorageKey()
      localStorage.removeItem(storageKey)
      setRecentProducts([])

      if (user?.id) {
        await supabase
          .from('user_recently_viewed')
          .delete()
          .eq('user_id', user.id)
      }
    } catch (error) {
      console.error('Error clearing history:', error)
    }
  }

  const getMostViewed = (limit: number = 5) => {
    return [...recentProducts]
      .sort((a, b) => b.viewCount - a.viewCount)
      .slice(0, limit)
  }

  const getRecent = (limit: number = 10) => {
    return recentProducts.slice(0, limit)
  }

  const wasViewed = (productId: string): boolean => {
    return recentProducts.some(item => item.product.id === productId)
  }

  const getViewDetails = (productId: string): ViewedProduct | undefined => {
    return recentProducts.find(item => item.product.id === productId)
  }

  return {
    recentProducts,
    addView,
    removeView,
    clearHistory,
    getMostViewed,
    getRecent,
    wasViewed,
    getViewDetails,
    count: recentProducts.length,
    syncing,
    isGuest: !user?.id
  }
}