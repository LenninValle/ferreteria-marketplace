// src/types/index.ts - CON CAMPOS DE DELIVERY ✅

export interface Category {
  id: string
  name: string
  slug?: string
  icon?: string
  description?: string
  is_active?: boolean
  display_order?: number
  created_at?: string
  updated_at?: string
}

export interface Subcategory {
  id: string
  category_id: string
  name: string
  slug?: string
  icon?: string
  description?: string
  is_active?: boolean
  display_order?: number
  created_at?: string
  updated_at?: string
  categories?: {
    id: string
    name: string
  }
}

export interface Product {
  id: string
  name: string
  description: string
  price: number
  currentPrice: number
  category: string
  subcategory_id?: string
  sku?: string
  images?: string[]
  image_url?: string
  availableQty: number
  created_at?: string
  updated_at?: string
}

export interface User {
  id: string
  email: string
  user_metadata?: {
    full_name?: string
  }
}

export interface Branch {
  id: string
  name: string
  address: string
  phone?: string
  email?: string
  latitude: number
  longitude: number
  is_active: boolean
  opening_hours?: string
  image_url?: string
  district?: string
  opening_time?: string
  closing_time?: string
  working_days?: string[]

  // NUEVOS CAMPOS DE DELIVERY ✅
  has_delivery: boolean
  delivery_cost: number
  delivery_radius_km?: number
  delivery_time?: string
}

export interface CartItem {
  product: Product
  qty: number
}

export interface UserRole {
  branch_id: string
  role: 'customer' | 'employee' | 'manager' | 'administrator'
}

export interface StockMovement {
  id: string
  product_id: string
  branch_id: string
  movement_type: 'sale' | 'purchase' | 'adjustment' | 'transfer'
  quantity: number
  previous_stock: number
  new_stock: number
  notes?: string
  reference_id?: string
  created_by?: string
  created_at: string
  products?: {
    name: string
  }
  branches?: {
    name: string
  }
}

// NUEVO: Tipo para órdenes con delivery
export interface Order {
  id: string
  user_id: string
  branch_id: string
  total: number
  subtotal: number
  tax: number
  status: 'pending' | 'confirmed' | 'processing' | 'completed' | 'cancelled'

  // Datos del cliente
  customer_name: string
  customer_phone: string
  customer_address?: string
  customer_city?: string
  customer_district?: string
  payment_method: 'cash' | 'card' | 'transfer'
  notes?: string

  // NUEVOS CAMPOS DE DELIVERY ✅
  delivery_type: 'pickup' | 'home'
  delivery_cost: number

  created_at: string
  updated_at?: string
}

// ============================================
// VENDOR APPLICATIONS (Solicitudes de Ferreterías)
// ============================================

export interface VendorApplication {
  id: string
  business_name: string
  ruc: string
  legal_representative: string
  email: string
  phone?: string
  address: string
  district?: string
  city?: string
  years_in_business?: number
  number_of_employees?: number
  estimated_monthly_sales?: number
  description?: string
  latitude?: number
  longitude?: number
  status: 'pending' | 'approved' | 'rejected'
  rejection_reason?: string
  created_at: string
  reviewed_at?: string
  reviewed_by?: string
  branch_id?: string
}

export interface VendorApplicationForm {
  business_name: string
  ruc: string
  legal_representative: string
  email: string
  phone: string
  address: string
  district: string
  years_in_business: number
  number_of_employees: number
  estimated_monthly_sales: number
  description: string
}