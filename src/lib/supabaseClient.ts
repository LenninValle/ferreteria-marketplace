// src/lib/supabaseClient.ts - VERSIÓN FINAL
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

console.log('🔧 Inicializando Supabase Client...')
console.log('URL:', supabaseUrl ? '✅ Presente' : '❌ FALTANTE')
console.log('Key:', supabaseAnonKey ? `✅ Presente (${supabaseAnonKey.length} chars)` : '❌ FALTANTE')

if (!supabaseUrl || !supabaseAnonKey) {
  const errorMsg = '❌ ERROR CRÍTICO: Faltan variables de entorno de Supabase'
  console.error(errorMsg)
  throw new Error(errorMsg)
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: 'pkce'
  },
  global: {
    headers: {
      'x-application-name': 'ferreteria-app'
    }
  }
})

console.log('✅ Supabase Client creado exitosamente')

// Test de conexión
console.log('🧪 Probando conexión a Supabase...')
;(async () => {
  try {
    const { error } = await supabase.from('products').select('id').limit(1)
    if (error) {
      console.error('❌ Error en conexión Supabase:', error.message)
    } else {
      console.log('✅ Conexión Supabase exitosa')
    }
  } catch (err) {
    console.error('💥 Error inesperado:', err)
  }
})()

// Disponible globalmente
declare global {
  interface Window {
    _supabase: typeof supabase
  }
}

window._supabase = supabase
console.log('🌐 Supabase disponible como window._supabase')