// src/contexts/AppContext.tsx - CON SISTEMA DE ROLES CORREGIDO ✅
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { createClient, SupabaseClient, User } from '@supabase/supabase-js'
import { Product, Branch } from '../types'
import { useToast } from './ToastContext'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Faltan variables de entorno de Supabase')
}

const supabase = createClient(supabaseUrl, supabaseAnonKey)

interface CartItem {
  product: Product
  qty: number
}

interface UserRole {
  branch_id: string
  role: 'customer' | 'employee' | 'manager' | 'administrator'
}

interface AppContextType {
  supabase: SupabaseClient
  user: User | null
  cart: CartItem[]
  selectedBranch: Branch | null
  setSelectedBranch: (branch: Branch | null) => void
  addToCart: (product: Product, qty?: number) => Promise<void>
  removeFromCart: (productId: string) => Promise<void>
  updateCartQuantity: (productId: string, qty: number) => Promise<void>
  clearCart: () => Promise<void>
  logout: () => void
  hasPermission: (role: 'employee' | 'manager' | 'administrator') => boolean
  getCurrentRole: () => string
  syncCart: () => Promise<void>
  userRoles: UserRole[]
  loadUserRoles: () => Promise<void>
}

const AppContext = createContext<AppContextType | undefined>(undefined)

// 🔒 KEYS para localStorage
const STORAGE_KEYS = {
  CART: 'ferreteria_cart',
  BRANCH: 'ferreteria_selected_branch',
  LAST_SYNC: 'ferreteria_last_cart_sync'
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [cart, setCart] = useState<CartItem[]>([])
  const [selectedBranch, setSelectedBranchState] = useState<Branch | null>(null)
  const [userRoles, setUserRoles] = useState<UserRole[]>([])
  const { success: showSuccess } = useToast()

  // 💾 Guardar carrito en localStorage
  const saveCartToLocalStorage = (cartItems: CartItem[]) => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cartItems))
      localStorage.setItem(STORAGE_KEYS.LAST_SYNC, new Date().toISOString())
    } catch (error) {
      console.error('Error saving cart to localStorage:', error)
    }
  }

  // 📥 Cargar carrito de localStorage
  const loadCartFromLocalStorage = (): CartItem[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CART)
      if (stored) {
        return JSON.parse(stored)
      }
    } catch (error) {
      console.error('Error loading cart from localStorage:', error)
    }
    return []
  }

  // 💾 Guardar sucursal en localStorage
  const saveBranchToLocalStorage = (branch: Branch | null) => {
    try {
      if (branch) {
        localStorage.setItem(STORAGE_KEYS.BRANCH, JSON.stringify(branch))
      } else {
        localStorage.removeItem(STORAGE_KEYS.BRANCH)
      }
    } catch (error) {
      console.error('Error saving branch to localStorage:', error)
    }
  }

  // 📥 Cargar sucursal de localStorage
  const loadBranchFromLocalStorage = (): Branch | null => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.BRANCH)
      if (stored) {
        return JSON.parse(stored)
      }
    } catch (error) {
      console.error('Error loading branch from localStorage:', error)
    }
    return null
  }

  // 🆕 CARGAR ROLES DEL USUARIO DESDE LA BD
  const loadUserRoles = async () => {
    if (!user) {
      setUserRoles([])
      return
    }

    try {
      const { data, error } = await supabase
        .from('user_branch_roles')
        .select('branch_id, role')
        .eq('user_id', user.id)

      if (error) {
        console.error('Error cargando roles:', error)
        setUserRoles([])
        return
      }

      setUserRoles(data || [])
    } catch (error) {
      console.error('Error en loadUserRoles:', error)
      setUserRoles([])
    }
  }

  // 📄 Sincronizar carrito local con backend
  const syncCartToBackend = async (cartItems: CartItem[]) => {
    if (!user) return

    try {
      await supabase
        .from('cart')
        .delete()
        .eq('user_id', user.id)

      if (cartItems.length > 0) {
        const itemsToInsert = cartItems.map(item => ({
          user_id: user.id,
          product_id: item.product.id,
          quantity: item.qty
        }))

        const { error } = await supabase
          .from('cart')
          .insert(itemsToInsert)

        if (error) throw error
      }
    } catch (error) {
      console.error('Error syncing cart to backend:', error)
    }
  }

  // 📥 Cargar carrito desde BD
  const loadCartFromDB = async () => {
    if (!user) return []

    try {
      const { data: cartItems, error } = await supabase
        .from('cart')
        .select(`
          quantity,
          product_id,
          products (*)
        `)
        .eq('user_id', user.id)

      if (error) throw error

      const cartWithStock = await Promise.all(
        (cartItems || []).map(async (item: any) => {
          const product = item.products

          let currentPrice = product.price
          let availableQty = 0

          if (selectedBranch?.id) {
            const { data: stockData } = await supabase
              .from('stock')
              .select('qty, price')
              .eq('product_id', product.id)
              .eq('branch_id', selectedBranch.id)
              .single()

            if (stockData) {
              currentPrice = stockData.price || product.price
              availableQty = stockData.qty || 0
            }
          }

          return {
            product: {
              id: product.id,
              name: product.name,
              description: product.description || '',
              price: product.price,
              currentPrice,
              availableQty,
              category: product.category || 'Sin categoría',
              sku: product.sku,
              images: product.images || [],
              created_at: product.created_at,
              updated_at: product.updated_at
            },
            qty: item.quantity
          }
        })
      )

      return cartWithStock
    } catch (error) {
      console.error('Error loading cart from DB:', error)
      return []
    }
  }

  // 🔄 Sincronizar carrito (merge local + backend)
  const syncCart = async () => {
    if (!user) {
      const localCart = loadCartFromLocalStorage()
      setCart(localCart)
      return
    }

    try {
      const localCart = loadCartFromLocalStorage()
      const backendCart = await loadCartFromDB()

      const mergedMap = new Map<string, CartItem>()

      backendCart.forEach(item => {
        mergedMap.set(item.product.id, item)
      })

      localCart.forEach(localItem => {
        const existing = mergedMap.get(localItem.product.id)
        if (existing) {
          existing.qty = Math.max(existing.qty, localItem.qty)
        } else {
          mergedMap.set(localItem.product.id, localItem)
        }
      })

      const mergedCart = Array.from(mergedMap.values())
      setCart(mergedCart)

      saveCartToLocalStorage(mergedCart)
      await syncCartToBackend(mergedCart)
    } catch (error) {
      console.error('Error syncing cart:', error)
      const localCart = loadCartFromLocalStorage()
      setCart(localCart)
    }
  }

  // Cargar usuario
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const newUser = session?.user ?? null
      setUser(newUser)

      if (!newUser) {
        const localCart = loadCartFromLocalStorage()
        setCart(localCart)
        setUserRoles([])
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  // 🆕 AUTO-SELECCIONAR SUCURSAL CON PERMISOS
  const selectBranchWithPermissions = async () => {
    if (!user || userRoles.length === 0) return

    if (selectedBranch) {
      const hasRoleInSelected = userRoles.some(r => r.branch_id === selectedBranch.id)
      if (hasRoleInSelected) {
        return
      }
    }

    const firstRoleWithBranch = userRoles[0]
    if (firstRoleWithBranch) {
      const { data: branch, error } = await supabase
        .from('branches')
        .select('*')
        .eq('id', firstRoleWithBranch.branch_id)
        .single()

      if (error) {
        console.error('Error cargando sucursal:', error)
        return
      }

      if (branch) {
        setSelectedBranch(branch)
      }
    }
  }

  // 🆕 CARGAR ROLES CUANDO CAMBIA EL USUARIO
  useEffect(() => {
    if (user) {
      loadUserRoles()
    }
  }, [user?.id])

  // 🆕 AUTO-SELECCIONAR SUCURSAL CUANDO SE CARGAN LOS ROLES
  useEffect(() => {
    if (userRoles.length > 0) {
      selectBranchWithPermissions()
    }
  }, [userRoles])

  // Cargar sucursal al inicio
  useEffect(() => {
    const savedBranch = loadBranchFromLocalStorage()
    if (savedBranch) {
      setSelectedBranchState(savedBranch)
    }
  }, [])

  // Sincronizar carrito cuando cambia usuario o sucursal
  useEffect(() => {
    syncCart()
  }, [user?.id, selectedBranch?.id])

  // Actualizar carrito cuando cambia
  useEffect(() => {
    if (cart.length >= 0) {
      saveCartToLocalStorage(cart)
    }
  }, [cart])

  // Wrapper para setSelectedBranch
  const setSelectedBranch = (branch: Branch | null) => {
    setSelectedBranchState(branch)
    saveBranchToLocalStorage(branch)
  }

  // Agregar al carrito
  const addToCart = async (product: Product, quantity: number = 1) => {
    const newCart = [...cart]
    const existingIndex = newCart.findIndex(item => item.product.id === product.id)

    if (existingIndex >= 0) {
      newCart[existingIndex].qty += quantity
    } else {
      newCart.push({ product, qty: quantity })
    }

    setCart(newCart)
    saveCartToLocalStorage(newCart)

    if (user) {
      try {
        const { data: existing } = await supabase
          .from('cart')
          .select('*')
          .eq('user_id', user.id)
          .eq('product_id', product.id)
          .maybeSingle()

        if (existing) {
          await supabase
            .from('cart')
            .update({
              quantity: existing.quantity + quantity,
              updated_at: new Date().toISOString()
            })
            .eq('id', existing.id)
        } else {
          await supabase
            .from('cart')
            .insert({
              user_id: user.id,
              product_id: product.id,
              quantity
            })
        }
      } catch (error) {
        console.error('Error syncing to backend:', error)
      }
    }

    showSuccess(`${product.name} agregado al carrito`)
  }

  // Actualizar cantidad
  const updateCartQuantity = async (productId: string, quantity: number) => {
    if (quantity <= 0) {
      await removeFromCart(productId)
      return
    }

    const newCart = cart.map(item =>
      item.product.id === productId
        ? { ...item, qty: quantity }
        : item
    )

    setCart(newCart)
    saveCartToLocalStorage(newCart)

    if (user) {
      try {
        await supabase
          .from('cart')
          .update({
            quantity,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', user.id)
          .eq('product_id', productId)
      } catch (error) {
        console.error('Error updating backend:', error)
      }
    }
  }

  // Eliminar del carrito
  const removeFromCart = async (productId: string) => {
    const newCart = cart.filter(item => item.product.id !== productId)
    setCart(newCart)
    saveCartToLocalStorage(newCart)

    if (user) {
      try {
        await supabase
          .from('cart')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', productId)
      } catch (error) {
        console.error('Error removing from backend:', error)
      }
    }

    showSuccess('Producto eliminado del carrito')
  }

  // Limpiar carrito
  const clearCart = async () => {
    setCart([])
    saveCartToLocalStorage([])

    if (user) {
      try {
        await supabase
          .from('cart')
          .delete()
          .eq('user_id', user.id)
      } catch (error) {
        console.error('Error clearing backend cart:', error)
      }
    }
  }

  // Logout
  const logout = async () => {
    await supabase.auth.signOut()

    const currentCart = [...cart]
    saveCartToLocalStorage(currentCart)

    setSelectedBranch(null)
    setUserRoles([])

    // Redirigir a la página de inicio después de cerrar sesión
    window.location.href = '/'
  }

  // 🆕 SISTEMA DE ROLES Y PERMISOS
  const hasPermission = (requiredRole: 'employee' | 'manager' | 'administrator'): boolean => {
    if (!user) {
      return false
    }

    // Super admin (hardcoded)
    if (user.email === 'diarionoticias9@gmail.com') {
      return true
    }

    if (!selectedBranch) {
      return false
    }

    const roleForBranch = userRoles.find(r => r.branch_id === selectedBranch.id)

    if (!roleForBranch) {
      return false
    }

    const roleHierarchy = {
      'customer': 0,
      'employee': 1,
      'manager': 2,
      'administrator': 3
    }

    const currentLevel = roleHierarchy[roleForBranch.role] || 0
    const requiredLevel = roleHierarchy[requiredRole]

    return currentLevel >= requiredLevel
  }

  // 🆕 GET CURRENT ROLE
  const getCurrentRole = (): string => {
    if (!user) return 'customer'

    // Super admin
    if (user.email === 'diarionoticias9@gmail.com') {
      return 'administrator'
    }

    if (!selectedBranch) return 'customer'

    const roleForBranch = userRoles.find(r => r.branch_id === selectedBranch.id)

    return roleForBranch?.role || 'customer'
  }

  return (
    <AppContext.Provider
      value={{
        supabase,
        user,
        cart,
        selectedBranch,
        setSelectedBranch,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        logout,
        hasPermission,
        getCurrentRole,
        syncCart,
        userRoles,
        loadUserRoles
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useAppContext() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider')
  }
  return context
}