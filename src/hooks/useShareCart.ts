// src/hooks/useShareCart.ts - COMPARTIR CARRITO
import { useState } from 'react'
import { useAppContext } from '../contexts/AppContext'
import { useToast } from '../contexts/ToastContext'

interface ShareCartData {
  id: string
  items: any[]
  createdAt: string
  expiresAt: string
  createdBy: string
}

export function useShareCart() {
  const { cart, supabase, user } = useAppContext()
  const { success: showSuccess, error: showError } = useToast()
  const [loading, setLoading] = useState(false)
  const [shareUrl, setShareUrl] = useState<string | null>(null)

  // Generar código único corto
  const generateShareCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase()
  }

  // Crear carrito compartido
  const createSharedCart = async () => {
    if (cart.length === 0) {
      showError('El carrito está vacío')
      return null
    }

    setLoading(true)
    try {
      const shareCode = generateShareCode()
      const expiresAt = new Date()
      expiresAt.setDate(expiresAt.getDate() + 7) // Expira en 7 días

      const shareData: ShareCartData = {
        id: shareCode,
        items: cart.map(item => ({
          productId: item.product.id,
          productName: item.product.name,
          quantity: item.qty,
          price: item.product.currentPrice,
          image: item.product.images?.[0]
        })),
        createdAt: new Date().toISOString(),
        expiresAt: expiresAt.toISOString(),
        createdBy: user?.email || 'guest'
      }

      // Guardar en Supabase (si tienes tabla shared_carts)
      // Si no, guardar en localStorage como fallback
      try {
        const { error: dbError } = await supabase
          .from('shared_carts')
          .insert({
            share_code: shareCode,
            cart_data: shareData,
            expires_at: expiresAt.toISOString(),
            user_id: user?.id || null
          })

        if (dbError) throw dbError
      } catch (error) {
        // Fallback: guardar en localStorage
        console.log('Usando localStorage como fallback para compartir', error)
        const allShared = localStorage.getItem('ferreteria_shared_carts') || '{}'
        const sharedCarts = JSON.parse(allShared)
        sharedCarts[shareCode] = shareData
        localStorage.setItem('ferreteria_shared_carts', JSON.stringify(sharedCarts))
      }

      const url = `${window.location.origin}/carrito-compartido/${shareCode}`
      setShareUrl(url)
      showSuccess('¡Carrito listo para compartir!')
      
      return { shareCode, url }
    } catch (error) {
      console.error('Error creating shared cart:', error)
      showError('Error al crear enlace para compartir')
      return null
    } finally {
      setLoading(false)
    }
  }

  // Cargar carrito compartido
  const loadSharedCart = async (shareCode: string) => {
    setLoading(true)
    try {
      // Intentar cargar de Supabase
      const { data } = await supabase
        .from('shared_carts')
        .select('*')
        .eq('share_code', shareCode)
        .single()

      if (data) {
        // Verificar que no haya expirado
        const expiresAt = new Date(data.expires_at)
        if (expiresAt < new Date()) {
          showError('Este enlace ha expirado')
          return null
        }
        return data.cart_data
      }

      // Fallback: buscar en localStorage
      const allShared = localStorage.getItem('ferreteria_shared_carts')
      if (allShared) {
        const sharedCarts = JSON.parse(allShared)
        const cartData = sharedCarts[shareCode]
        
        if (cartData) {
          // Verificar expiración
          const expiresAt = new Date(cartData.expiresAt)
          if (expiresAt < new Date()) {
            showError('Este enlace ha expirado')
            return null
          }
          return cartData
        }
      }

      showError('Carrito compartido no encontrado')
      return null
    } catch (error) {
      console.error('Error loading shared cart:', error)
      showError('Error al cargar carrito compartido')
      return null
    } finally {
      setLoading(false)
    }
  }

  // Copiar URL al portapapeles
  const copyToClipboard = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      showSuccess('¡Enlace copiado al portapapeles!')
      return true
    } catch (error) {
      console.error('Error copying to clipboard:', error)
      showError('No se pudo copiar el enlace')
      return false
    }
  }

  // Compartir por WhatsApp
  const shareViaWhatsApp = (url: string, message?: string) => {
    const text = message || `¡Mira estos productos que encontré! ${url}`
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`
    window.open(whatsappUrl, '_blank')
  }

  // Compartir por Email
  const shareViaEmail = (url: string) => {
    const subject = 'Te comparto mi carrito de compras'
    const body = `Hola! Te comparto estos productos que me interesan:\n\n${url}\n\n¡Échale un vistazo!`
    const mailtoUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    window.location.href = mailtoUrl
  }

  // Compartir con Web Share API (si está disponible)
  const shareNative = async (url: string) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Mi carrito de compras',
          text: 'Mira estos productos que encontré',
          url: url
        })
        showSuccess('¡Compartido exitosamente!')
        return true
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          console.error('Error sharing:', error)
        }
        return false
      }
    }
    return false
  }

  return {
    loading,
    shareUrl,
    createSharedCart,
    loadSharedCart,
    copyToClipboard,
    shareViaWhatsApp,
    shareViaEmail,
    shareNative,
    canNativeShare: !!navigator.share
  }
}