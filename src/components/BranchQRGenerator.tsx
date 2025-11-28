// src/components/BranchQRGenerator.tsx - GENERADOR DE QR POR SUCURSAL
import { useState, useRef, useEffect } from 'react'
import { useAppContext } from '../contexts/AppContext'
import QRCode from 'qrcode'

interface Branch {
  id: string
  name: string
  address: string
  phone?: string
  slug?: string
}

interface BranchQRGeneratorProps {
  branchId?: string
  showAll?: boolean
}

export function BranchQRGenerator({ branchId, showAll = false }: BranchQRGeneratorProps) {
  const { supabase } = useAppContext()
  const [branches, setBranches] = useState<Branch[]>([])
  const [selectedBranchId, setSelectedBranchId] = useState(branchId || '')
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const selectedBranch = branches.find((b: Branch) => b.id === selectedBranchId)

  // Cargar sucursales
  useEffect(() => {
    loadBranches()
  }, [])

  const loadBranches = async () => {
    try {
      const { data, error } = await supabase
        .from('branches')
        .select('*')
        .eq('is_active', true)
      
      if (error) throw error
      setBranches(data || [])
    } catch (error) {
      console.error('Error loading branches:', error)
    }
  }

  // Generar QR cuando cambia la sucursal
  useEffect(() => {
    if (selectedBranchId) {
      generateQR(selectedBranchId)
    }
  }, [selectedBranchId])

  const generateQR = async (bId: string) => {
    setLoading(true)
    try {
      const branch = branches.find((b: Branch) => b.id === bId)
      if (!branch) return

      // Generar URL para el QR
      const baseUrl = window.location.origin
      const qrUrl = `${baseUrl}/?sucursal=${bId}`

      // Generar QR code
      const canvas = canvasRef.current
      if (canvas) {
        await QRCode.toCanvas(canvas, qrUrl, {
          width: 300,
          margin: 2,
          color: {
            dark: '#1e40af', // Azul
            light: '#ffffff'
          }
        })

        // Convertir a data URL para descargar
        const dataUrl = canvas.toDataURL('image/png')
        setQrDataUrl(dataUrl)
      }
    } catch (error) {
      console.error('Error generando QR:', error)
    } finally {
      setLoading(false)
    }
  }

  const downloadQR = () => {
    if (!qrDataUrl || !selectedBranch) return

    const link = document.createElement('a')
    link.download = `QR-${selectedBranch.name.replace(/\s+/g, '-')}.png`
    link.href = qrDataUrl
    link.click()
  }

  const downloadPoster = () => {
    if (!selectedBranch) return

    // Crear canvas para el poster
    const posterCanvas = document.createElement('canvas')
    posterCanvas.width = 800
    posterCanvas.height = 1000
    const ctx = posterCanvas.getContext('2d')
    if (!ctx) return

    // Fondo
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, 800, 1000)

    // Header azul
    ctx.fillStyle = '#1e40af'
    ctx.fillRect(0, 0, 800, 150)

    // Título
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 48px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('🛠️ Ferretería', 400, 70)
    ctx.font = '32px Arial'
    ctx.fillText(selectedBranch.name, 400, 120)

    // Instrucciones
    ctx.fillStyle = '#1f2937'
    ctx.font = 'bold 36px Arial'
    ctx.fillText('Escanea para ver', 400, 230)
    ctx.fillText('nuestros productos', 400, 280)

    // QR Code
    if (canvasRef.current) {
      ctx.drawImage(canvasRef.current, 250, 330, 300, 300)
    }

    // Footer con info
    ctx.fillStyle = '#6b7280'
    ctx.font = '24px Arial'
    ctx.fillText('📍 ' + selectedBranch.address, 400, 700)
    
    if (selectedBranch.phone) {
      ctx.fillText('📞 ' + selectedBranch.phone, 400, 750)
    }

    ctx.font = 'bold 20px Arial'
    ctx.fillText('Escanea y compra desde tu celular', 400, 850)

    // Descargar
    const link = document.createElement('a')
    link.download = `Poster-QR-${selectedBranch.name.replace(/\s+/g, '-')}.png`
    link.href = posterCanvas.toDataURL('image/png')
    link.click()
  }

  const generateAllQRs = async () => {
    for (const branch of branches) {
      setSelectedBranchId(branch.id)
      await new Promise(resolve => setTimeout(resolve, 500))
      downloadQR()
    }
  }

  if (showAll) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-6">🎯 Generar QRs para Todas las Sucursales</h2>
        
        <div className="space-y-4">
          {branches.map(branch => (
            <div key={branch.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h3 className="font-semibold">{branch.name}</h3>
                <p className="text-sm text-gray-600">{branch.address}</p>
              </div>
              <button
                onClick={() => {
                  setSelectedBranchId(branch.id)
                  setTimeout(() => downloadQR(), 500)
                }}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                Descargar QR
              </button>
            </div>
          ))}

          <button
            onClick={generateAllQRs}
            className="w-full bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700"
          >
            📥 Descargar Todos los QRs
          </button>
        </div>

        {/* Canvas oculto para generar QRs */}
        <canvas ref={canvasRef} className="hidden" />
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-6">📱 Generador de Códigos QR</h2>

      {/* Selector de sucursal */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Selecciona la Sucursal:
        </label>
        <select
          value={selectedBranchId}
          onChange={(e) => setSelectedBranchId(e.target.value)}
          className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
        >
          <option value="">-- Selecciona --</option>
          {branches.map((branch: Branch) => (
            <option key={branch.id} value={branch.id}>
              {branch.name} - {branch.address}
            </option>
          ))}
        </select>
      </div>

      {selectedBranch && (
        <>
          {/* Preview del QR */}
          <div className="bg-gray-50 rounded-lg p-6 mb-6 text-center">
            <h3 className="font-semibold text-lg mb-4">
              QR Code: {selectedBranch.name}
            </h3>
            
            {loading ? (
              <div className="flex justify-center items-center h-[300px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <div className="flex justify-center">
                <canvas ref={canvasRef} className="border-4 border-white shadow-lg" />
              </div>
            )}

            <div className="mt-4 text-sm text-gray-600">
              <p>📍 {selectedBranch.address}</p>
              {selectedBranch.phone && <p>📞 {selectedBranch.phone}</p>}
              <p className="mt-2 font-mono text-xs bg-gray-100 p-2 rounded">
                {window.location.origin}/?sucursal={selectedBranchId}
              </p>
            </div>
          </div>

          {/* Botones de acción */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={downloadQR}
              disabled={!qrDataUrl}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Descargar QR
            </button>

            <button
              onClick={downloadPoster}
              disabled={!qrDataUrl}
              className="bg-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              Descargar Poster
            </button>
          </div>

          {/* Instrucciones */}
          <div className="mt-6 bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
            <h4 className="font-semibold text-blue-900 mb-2">📋 Instrucciones de Uso:</h4>
            <ol className="list-decimal list-inside text-sm text-blue-800 space-y-1">
              <li>Descarga el QR o el poster completo</li>
              <li>Imprime en tamaño A4 o mayor</li>
              <li>Coloca afuera de la sucursal (visible desde la calle)</li>
              <li>Los clientes escanean y ven productos con stock de esa sucursal</li>
              <li>Pueden agregar al carrito y comprar directamente</li>
            </ol>
          </div>

          {/* Ejemplo de ubicación */}
          <div className="mt-6 bg-green-50 border-l-4 border-green-500 p-4 rounded">
            <h4 className="font-semibold text-green-900 mb-2">💡 Mejores Ubicaciones:</h4>
            <ul className="list-disc list-inside text-sm text-green-800 space-y-1">
              <li>Entrada principal del local</li>
              <li>Vitrina frontal</li>
              <li>Junto al cartel de horarios</li>
              <li>En el mostrador de atención</li>
            </ul>
          </div>
        </>
      )}
    </div>
  )
}