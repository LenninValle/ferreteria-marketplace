// src/hooks/useBranchQR.ts - CORREGIDO
import { useEffect } from 'react'
import { useAppContext } from '../contexts/AppContext'
import { useNavigate, useSearchParams } from 'react-router-dom'

interface Branch {
  id: string
  name: string
  address: string
  phone?: string
  slug?: string
  is_active: boolean
}

export function useBranchQR() {
  const { supabase, setSelectedBranch } = useAppContext() // ← AGREGADO setSelectedBranch
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  useEffect(() => {
    loadBranchAndSelect()
  }, [searchParams])

  const loadBranchAndSelect = async () => {
    // Verificar si hay un parámetro de sucursal en la URL
    const branchId = searchParams.get('sucursal')
    const branchSlug = searchParams.get('s')
    
    if (!branchId && !branchSlug) return

    try {
      // Cargar sucursales
      const { data: branches, error } = await supabase
        .from('branches')
        .select('*')
        .eq('is_active', true)
      
      if (error) throw error
      if (!branches) return

      // Buscar la sucursal
      const branch = branches.find((b: Branch) => 
        b.id === branchId || 
        b.slug === branchSlug ||
        b.name.toLowerCase().replace(/\s+/g, '-') === branchSlug
      )
      
      if (branch) {
        // ✅ CLAVE: Seleccionar la sucursal en el contexto
        setSelectedBranch(branch)
        
        // Guardar en localStorage para persistencia
        localStorage.setItem('qr_branch', branch.id)
        localStorage.setItem('qr_scanned', new Date().toISOString())
        localStorage.setItem('selected_branch', JSON.stringify(branch))
        
        console.log('✅ Sucursal seleccionada desde QR:', branch.name)
        
        // Redirigir a productos si no está ahí
        if (window.location.pathname === '/') {
          navigate('/productos')
        }
      }
    } catch (error) {
      console.error('Error loading branch:', error)
    }
  }

  // Generar URL para QR de una sucursal
  const generateQRUrl = (branchId: string) => {
    const baseUrl = window.location.origin
    return `${baseUrl}/?sucursal=${branchId}`
  }

  // Generar URL con slug
  const generateQRUrlWithSlug = (branchSlug: string) => {
    const baseUrl = window.location.origin
    return `${baseUrl}/?s=${branchSlug}`
  }

  // Verificar si llegó por QR
  const isQRScan = () => {
    const qrBranch = localStorage.getItem('qr_branch')
    const qrScanned = localStorage.getItem('qr_scanned')
    
    if (!qrBranch || !qrScanned) return false
    
    // Verificar si fue escaneado en las últimas 24 horas
    const scannedDate = new Date(qrScanned)
    const now = new Date()
    const hoursDiff = (now.getTime() - scannedDate.getTime()) / (1000 * 60 * 60)
    
    return hoursDiff < 24
  }

  return {
    generateQRUrl,
    generateQRUrlWithSlug,
    isQRScan
  }
}