// src/hooks/useWishlist.ts - HOOK DE FAVORITOS CON LOCALSTORAGE 💖
import { useState, useEffect } from 'react'
import { Product } from '../types'

const WISHLIST_KEY = 'ferreteria_wishlist'

export function useWishlist() {
  const [wishlist, setWishlist] = useState<Product[]>([])

  // Cargar wishlist desde localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_KEY)
      if (saved) {
        setWishlist(JSON.parse(saved))
      }
    } catch (error) {
      console.error('Error cargando wishlist:', error)
    }
  }, [])

  // Guardar wishlist en localStorage
  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist))
    } catch (error) {
      console.error('Error guardando wishlist:', error)
    }
  }, [wishlist])

  // Agregar a favoritos
  const addToWishlist = (product: Product) => {
    setWishlist(prev => {
      // Evitar duplicados
      if (prev.some(p => p.id === product.id)) {
        return prev
      }
      return [...prev, product]
    })
  }

  // Remover de favoritos
  const removeFromWishlist = (productId: string) => {
    setWishlist(prev => prev.filter(p => p.id !== productId))
  }

  // Toggle favorito
  const toggleWishlist = (product: Product) => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id)
    } else {
      addToWishlist(product)
    }
  }

  // Verificar si está en favoritos
  const isInWishlist = (productId: string): boolean => {
    return wishlist.some(p => p.id === productId)
  }

  // Limpiar todos los favoritos
  const clearWishlist = () => {
    setWishlist([])
  }

  return {
    wishlist,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    isInWishlist,
    clearWishlist,
    wishlistCount: wishlist.length
  }
}