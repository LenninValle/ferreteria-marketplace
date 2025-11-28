// src/pages/Branches.tsx - VERSIÓN MEJORADA CON QUICK WINS ⚡
import { useState, useEffect, useMemo } from 'react'
import { useAppContext } from '../contexts/AppContext'
import { useNavigate } from 'react-router-dom'
import BranchMap from '../components/BranchMap'
import { Branch } from '../types'

type ViewMode = 'grid' | 'list' | 'map'
type SortBy = 'distance' | 'name' | 'status'

export default function Branches() {
  const { setSelectedBranch, selectedBranch, supabase } = useAppContext()
  const navigate = useNavigate()
  const [branches, setBranches] = useState<Branch[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)

  // Filtros
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'closed'>('all')

  // Vista y ordenamiento
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [sortBy, setSortBy] = useState<SortBy>('name')

  // Paginación
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 12

  // Favoritos
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('favorite_branches')
    return saved ? JSON.parse(saved) : []
  })

  // 🆕 Modal de galería
  const [galleryModal, setGalleryModal] = useState<{ branch: Branch; images: string[] } | null>(null)

  useEffect(() => {
    loadBranches()
    getUserLocation()
  }, [])

  useEffect(() => {
    localStorage.setItem('favorite_branches', JSON.stringify(favorites))
  }, [favorites])

  const loadBranches = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase.from('branches').select('*').order('name')
      if (error) throw error
      setBranches(data || [])
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude }),
        (error) => console.log('ubicación no disponible:', error)
      )
    }
  }

  const isOpenNow = (branch: Branch): boolean => {
    if (!branch.opening_time || !branch.closing_time || !branch.working_days) return true
    const now = new Date()
    const currentDay = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][now.getDay()]
    if (!branch.working_days.includes(currentDay)) return false
    const currentTime = now.toTimeString().slice(0, 5)
    return currentTime >= branch.opening_time.slice(0, 5) && currentTime <= branch.closing_time.slice(0, 5)
  }

  // 🆕 Calcular tiempo hasta cierre
  const getClosingTime = (branch: Branch): string | null => {
    if (!isOpenNow(branch)) return null
    if (!branch.closing_time) return null

    const now = new Date()
    const [closeHour, closeMin] = branch.closing_time.split(':').map(Number)
    const closeTime = new Date()
    closeTime.setHours(closeHour, closeMin, 0)

    const diffMs = closeTime.getTime() - now.getTime()
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))

    if (diffHours > 0) {
      return `Cierra en ${diffHours}h ${diffMins}min`
    } else if (diffMins > 0) {
      return `Cierra en ${diffMins} minutos`
    } else {
      return 'Cerrando pronto'
    }
  }

  const getScheduleText = (branch: Branch): string => {
    if (!branch.opening_time || !branch.closing_time) {
      return branch.opening_hours || 'Horario no disponible'
    }
    const openTime = branch.opening_time.slice(0, 5)
    const closeTime = branch.closing_time.slice(0, 5)
    const days = branch.working_days?.length || 0
    if (days === 7) return `Todos los días ${openTime} - ${closeTime}`
    if (days === 6) return `Lun-Sáb ${openTime} - ${closeTime}`
    if (days === 5) return `Lun-Vie ${openTime} - ${closeTime}`
    return `${openTime} - ${closeTime}`
  }

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  }

  const handleSelectBranch = (branch: Branch) => {
    setSelectedBranch(branch)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openInMaps = (branch: Branch) => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${branch.latitude},${branch.longitude}`, '_blank')
  }

  // 🆕 Abrir WhatsApp
  const openWhatsApp = (phone: string, branchName: string) => {
    const cleanPhone = phone.replace(/\D/g, '')
    const message = encodeURIComponent(`Hola, tengo una consulta sobre la sucursal ${branchName}`)
    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank')
  }

  // 🆕 Ver productos de esta sucursal
  const viewBranchProducts = (branch: Branch) => {
    setSelectedBranch(branch)
    navigate('/productos')
  }

  const toggleFavorite = (branchId: string) => {
    setFavorites(prev =>
      prev.includes(branchId)
        ? prev.filter(id => id !== branchId)
        : [...prev, branchId]
    )
  }

  // 🆕 Abrir galería de fotos
  const openGallery = (branch: Branch) => {
    // Por ahora usamos la imagen principal, pero puedes agregar más URLs
    const images = branch.image_url ? [branch.image_url] : []
    setGalleryModal({ branch, images })
  }

  const districts = useMemo(() => {
    const uniqueDistricts = [...new Set(branches.map(b => b.district).filter(Boolean))] as string[]
    return uniqueDistricts.sort()
  }, [branches])

  const processedBranches = useMemo(() => {
    let result = branches.filter(branch => {
      if (!branch.is_active) return false

      if (searchTerm) {
        const search = searchTerm.toLowerCase()
        const matchName = branch.name.toLowerCase().includes(search)
        const matchAddress = branch.address?.toLowerCase().includes(search)
        const matchDistrict = branch.district?.toLowerCase().includes(search)
        if (!matchName && !matchAddress && !matchDistrict) return false
      }

      if (selectedDistrict !== 'all' && branch.district !== selectedDistrict) return false
      if (statusFilter === 'open' && !isOpenNow(branch)) return false
      if (statusFilter === 'closed' && isOpenNow(branch)) return false

      return true
    })

    result.sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name)
      } else if (sortBy === 'status') {
        const aOpen = isOpenNow(a) ? 1 : 0
        const bOpen = isOpenNow(b) ? 1 : 0
        return bOpen - aOpen
      } else if (sortBy === 'distance' && userLocation) {
        const distA = calculateDistance(userLocation.lat, userLocation.lng, a.latitude, a.longitude)
        const distB = calculateDistance(userLocation.lat, userLocation.lng, b.latitude, b.longitude)
        return distA - distB
      }
      return 0
    })

    return result
  }, [branches, searchTerm, selectedDistrict, statusFilter, sortBy, userLocation])

  const totalPages = Math.ceil(processedBranches.length / itemsPerPage)
  const paginatedBranches = processedBranches.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, selectedDistrict, statusFilter, sortBy])

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>
  if (error) return <div className="max-w-7xl mx-auto p-4"><div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">Error: {error}</div></div>

  return (
    <div className="max-w-7xl mx-auto p-4 pb-20 md:pb-6 space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold mb-3">🏪 Ferreterías Asociadas</h1>
        <p className="text-gray-600">Explora - {branches.filter(b => b.is_active).length} ferreterías independientes en nuestra plataforma</p>
      </div>

      {/* Sucursal seleccionada */}
      {selectedBranch && (
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg flex justify-between items-center">
          <div>
            <p className="text-sm text-blue-700 font-medium">Sucursal seleccionada:</p>
            <p className="text-lg font-bold text-blue-900">{selectedBranch.name}</p>
          </div>
          <button onClick={() => setSelectedBranch(null)} className="text-blue-600 hover:text-blue-800 text-xl">✕</button>
        </div>
      )}

      {/* Barra de búsqueda y vista */}
      <div className="bg-white rounded-lg shadow-md border p-4">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="flex-1">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar por nombre, dirección o distrito..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <svg className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              {searchTerm && (
                <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">✕</button>
              )}
            </div>
          </div>

          <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
            <button onClick={() => setViewMode('grid')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${viewMode === 'grid' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`} title="Vista de tarjetas">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button onClick={() => setViewMode('list')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${viewMode === 'list' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`} title="Vista de lista">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <button onClick={() => setViewMode('map')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${viewMode === 'map' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`} title="Vista de mapa">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <select value={selectedDistrict} onChange={(e) => setSelectedDistrict(e.target.value)} className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
            <option value="all">📍 Todos los distritos</option>
            {districts.map(district => (
              <option key={district} value={district}>{district}</option>
            ))}
          </select>

          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)} className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
            <option value="all">🕐 Todas</option>
            <option value="open">✅ Solo abiertas</option>
            <option value="closed">🔒 Solo cerradas</option>
          </select>

          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortBy)} className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
            <option value="name">🔤 Ordenar: A-Z</option>
            <option value="status">🟢 Ordenar: Abiertas primero</option>
            {userLocation && <option value="distance">📍 Ordenar: Más cercanas</option>}
          </select>
        </div>

        <div className="mt-3 text-sm text-gray-600 flex items-center justify-between">
          <span>Mostrando <strong>{processedBranches.length}</strong> de <strong>{branches.filter(b => b.is_active).length}</strong> sucursales</span>
          {favorites.length > 0 && <span className="text-yellow-600 font-medium">⭐ {favorites.length} favoritas</span>}
        </div>
      </div>

      {/* Mapa */}
      <div className={viewMode === 'map' ? 'h-[70vh]' : 'h-64'}>
        <BranchMap branches={processedBranches} selectedBranch={selectedBranch} onBranchSelect={handleSelectBranch} />
      </div>

      {/* Contenido según vista */}
      {viewMode !== 'map' && (
        <>
          {/* Vista Grid */}
          {viewMode === 'grid' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedBranches.map(branch => {
                const distance = userLocation ? calculateDistance(userLocation.lat, userLocation.lng, branch.latitude, branch.longitude) : null
                const isOpen = isOpenNow(branch)
                const isFavorite = favorites.includes(branch.id)
                const closingTime = getClosingTime(branch)

                return (
                  <div key={branch.id} className={`border rounded-xl overflow-hidden transition-all hover:shadow-xl shadow-md ${selectedBranch?.id === branch.id ? 'ring-2 ring-blue-500' : ''}`}>
                    {/* Imagen con click para galería */}
                    <div
                      className="h-48 bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center relative cursor-pointer group"
                      onClick={() => branch.image_url && openGallery(branch)}
                    >
                      {branch.image_url ? (
                        <>
                          <img src={branch.image_url} alt={branch.name} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
                            <span className="text-white opacity-0 group-hover:opacity-100 text-sm font-medium">Ver fotos</span>
                          </div>
                        </>
                      ) : (
                        <div className="text-center">
                          <span className="text-6xl">🏢</span>
                          <p className="text-white text-sm mt-2">Sin foto</p>
                        </div>
                      )}

                      {/* Badges superiores */}
                      <div className="absolute top-3 left-3 right-3 flex gap-2 justify-between">
                        <div className="flex gap-2">
                          {branch.has_delivery && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-bold bg-purple-500 text-white">
                              ⚡ Retiro Rápido
                            </span>
                          )}
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              toggleFavorite(branch.id)
                            }}
                            className={`p-2 rounded-full backdrop-blur-sm ${isFavorite ? 'bg-yellow-400 text-white' : 'bg-white/80 text-gray-600'} hover:scale-110 transition-transform`}
                          >
                            {isFavorite ? '⭐' : '☆'}
                          </button>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${isOpen ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                            <span className="w-2 h-2 rounded-full mr-2 bg-white animate-pulse"></span>
                            {isOpen ? 'ABIERTO' : 'CERRADO'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-lg truncate">{branch.name}</h3>
                          {branch.district && (
                            <p className="text-sm text-gray-500 flex items-center mt-1">
                              <span className="mr-1">📍</span>
                              {branch.district}
                            </p>
                          )}
                        </div>
                        {selectedBranch?.id === branch.id && (
                          <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full ml-2 flex-shrink-0">✓</span>
                        )}
                      </div>

                      {distance && (
                        <div className="mb-3 text-sm text-blue-600 font-medium">
                          📍 A {distance.toFixed(1)} km de ti
                        </div>
                      )}

                      <div className="space-y-2 text-sm text-gray-600 mb-4">
                        <div className="flex"><span className="mr-2 flex-shrink-0">📍</span><span className="flex-1">{branch.address}</span></div>
                        {branch.phone && (
                          <div className="flex items-center">
                            <span className="mr-2 flex-shrink-0">📞</span>
                            <a href={`tel:${branch.phone}`} className="text-blue-600 hover:underline">{branch.phone}</a>
                          </div>
                        )}

                        <div className="flex items-start">
                          <span className="mr-2 flex-shrink-0">🕐</span>
                          <div className="flex-1">
                            <p className={isOpen ? 'text-green-700 font-medium' : 'text-red-700 font-medium'}>
                              {getScheduleText(branch)}
                            </p>
                            <p className="text-xs mt-0.5">
                              {isOpen ? (
                                <span className="text-green-600">{closingTime || 'Abierto ahora'}</span>
                              ) : (
                                <span className="text-red-600">Cerrado ahora</span>
                              )}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* 🆕 Botones mejorados */}
                      <div className="space-y-2">
                        <button
                          onClick={() => handleSelectBranch(branch)}
                          className={`w-full py-2.5 px-4 rounded-lg font-medium transition-colors ${selectedBranch?.id === branch.id
                            ? 'bg-blue-600 text-white'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                            }`}
                        >
                          {selectedBranch?.id === branch.id ? '✓ Seleccionada' : 'Seleccionar'}
                        </button>

                        {/* 🆕 Botón Ver Productos */}
                        <button
                          onClick={() => viewBranchProducts(branch)}
                          className="w-full py-2.5 px-4 rounded-lg font-medium border-2 border-green-600 text-green-600 hover:bg-green-50 transition-colors flex items-center justify-center gap-2"
                        >
                          <span>🛒</span>
                          Ver productos disponibles
                        </button>

                        <div className="grid grid-cols-2 gap-2">
                          {/* 🆕 Botón WhatsApp */}
                          {branch.phone && (
                            <button
                              onClick={() => openWhatsApp(branch.phone!, branch.name)}
                              className="py-2 px-3 rounded-lg font-medium border-2 border-green-500 text-green-600 hover:bg-green-50 transition-colors flex items-center justify-center gap-1 text-sm"
                            >
                              <span className="text-lg">💬</span>
                              WhatsApp
                            </button>
                          )}

                          <button
                            onClick={() => openInMaps(branch)}
                            className="py-2 px-3 rounded-lg font-medium border-2 border-blue-600 text-blue-600 hover:bg-blue-50 transition-colors flex items-center justify-center gap-1 text-sm"
                          >
                            <span>🗺️</span>
                            Cómo llegar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Vista Lista */}
          {viewMode === 'list' && (
            <div className="space-y-3">
              {paginatedBranches.map(branch => {
                const distance = userLocation ? calculateDistance(userLocation.lat, userLocation.lng, branch.latitude, branch.longitude) : null
                const isOpen = isOpenNow(branch)
                const isFavorite = favorites.includes(branch.id)
                const closingTime = getClosingTime(branch)

                return (
                  <div key={branch.id} className={`bg-white border rounded-lg p-4 hover:shadow-md transition-shadow ${selectedBranch?.id === branch.id ? 'ring-2 ring-blue-500' : ''}`}>
                    <div className="flex flex-col md:flex-row gap-4">
                      <div
                        className="md:w-32 md:h-32 h-24 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center flex-shrink-0 relative cursor-pointer"
                        onClick={() => branch.image_url && openGallery(branch)}
                      >
                        {branch.image_url ? (
                          <img src={branch.image_url} alt={branch.name} className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <span className="text-4xl">🏢</span>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            toggleFavorite(branch.id)
                          }}
                          className={`absolute top-2 right-2 p-1.5 rounded-full text-sm ${isFavorite ? 'bg-yellow-400 text-white' : 'bg-white/80 text-gray-600'}`}
                        >
                          {isFavorite ? '⭐' : '☆'}
                        </button>
                        {branch.has_delivery && (
                          <span className="absolute bottom-2 left-2 text-xs bg-purple-500 text-white px-2 py-1 rounded-full font-bold">⚡</span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-bold text-lg">{branch.name}</h3>
                            <p className="text-sm text-gray-500">{branch.district}</p>
                          </div>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold ${isOpen ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                            {isOpen ? 'ABIERTO' : 'CERRADO'}
                          </span>
                        </div>

                        <div className="grid md:grid-cols-2 gap-2 text-sm text-gray-600 mb-3">
                          <div>📍 {branch.address}</div>
                          {branch.phone && <div>📞 {branch.phone}</div>}
                          <div className={isOpen ? 'text-green-700 font-medium' : 'text-red-700 font-medium'}>
                            🕐 {getScheduleText(branch)}
                            {closingTime && <span className="text-xs ml-2 text-green-600">({closingTime})</span>}
                          </div>
                          {distance && <div className="text-blue-600 font-medium">📍 A {distance.toFixed(1)} km</div>}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => handleSelectBranch(branch)}
                            className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${selectedBranch?.id === branch.id
                              ? 'bg-blue-600 text-white'
                              : 'bg-blue-600 text-white hover:bg-blue-700'
                              }`}
                          >
                            {selectedBranch?.id === branch.id ? '✓ Seleccionada' : 'Seleccionar'}
                          </button>

                          <button
                            onClick={() => viewBranchProducts(branch)}
                            className="px-4 py-2 rounded-lg font-medium text-sm border-2 border-green-600 text-green-600 hover:bg-green-50 transition-colors"
                          >
                            🛒 Ver productos
                          </button>

                          {branch.phone && (
                            <button
                              onClick={() => openWhatsApp(branch.phone!, branch.name)}
                              className="px-4 py-2 rounded-lg font-medium text-sm border-2 border-green-500 text-green-600 hover:bg-green-50 transition-colors"
                            >
                              💬 WhatsApp
                            </button>
                          )}

                          <button
                            onClick={() => openInMaps(branch)}
                            className="px-4 py-2 rounded-lg font-medium text-sm border-2 border-blue-600 text-blue-600 hover:bg-blue-50 transition-colors"
                          >
                            🗺️ Cómo llegar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Paginación */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 rounded-lg border font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                ← Anterior
              </button>

              <div className="flex gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
                  if (
                    page === 1 ||
                    page === totalPages ||
                    (page >= currentPage - 1 && page <= currentPage + 1)
                  ) {
                    return (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`w-10 h-10 rounded-lg font-medium ${currentPage === page
                          ? 'bg-blue-600 text-white'
                          : 'border hover:bg-gray-50'
                          }`}
                      >
                        {page}
                      </button>
                    )
                  } else if (page === currentPage - 2 || page === currentPage + 2) {
                    return <span key={page} className="w-10 h-10 flex items-center justify-center">...</span>
                  }
                  return null
                })}
              </div>

              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 rounded-lg border font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Siguiente →
              </button>
            </div>
          )}
        </>
      )}

      {/* Sin resultados */}
      {processedBranches.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <p className="text-gray-500 text-lg mb-2">No se encontraron sucursales</p>
          <p className="text-gray-400 text-sm mb-4">Intenta ajustar los filtros de búsqueda</p>
          <button
            onClick={() => {
              setSearchTerm('')
              setSelectedDistrict('all')
              setStatusFilter('all')
            }}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Limpiar filtros
          </button>
        </div>
      )}

      {/* 🆕 Modal de Galería */}
      {galleryModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4"
          onClick={() => setGalleryModal(null)}
        >
          <div
            className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center z-10">
              <div>
                <h3 className="font-bold text-lg">{galleryModal.branch.name}</h3>
                <p className="text-sm text-gray-500">{galleryModal.branch.address}</p>
              </div>
              <button
                onClick={() => setGalleryModal(null)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ✕
              </button>
            </div>

            <div className="p-4">
              {galleryModal.images.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {galleryModal.images.map((img, idx) => (
                    <img
                      key={idx}
                      src={img}
                      alt={`${galleryModal.branch.name} - ${idx + 1}`}
                      className="w-full h-64 object-cover rounded-lg"
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <span className="text-6xl">📷</span>
                  <p className="text-gray-500 mt-4">No hay fotos disponibles</p>
                </div>
              )}

              {/* Info adicional en el modal */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg space-y-3">
                <div className="flex items-center gap-2">
                  <span className="font-medium">📍 Dirección:</span>
                  <span>{galleryModal.branch.address}</span>
                </div>
                {galleryModal.branch.phone && (
                  <div className="flex items-center gap-2">
                    <span className="font-medium">📞 Teléfono:</span>
                    <a href={`tel:${galleryModal.branch.phone}`} className="text-blue-600 hover:underline">
                      {galleryModal.branch.phone}
                    </a>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <span className="font-medium">🕐 Horario:</span>
                  <span>{getScheduleText(galleryModal.branch)}</span>
                </div>
                {galleryModal.branch.has_delivery && (
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-purple-500 text-white">
                      ⚡ Retiro Rápido Disponible
                    </span>
                  </div>
                )}

                <div className="flex gap-2 pt-3">
                  <button
                    onClick={() => {
                      handleSelectBranch(galleryModal.branch)
                      setGalleryModal(null)
                    }}
                    className="flex-1 py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                  >
                    Seleccionar esta sucursal
                  </button>
                  <button
                    onClick={() => openInMaps(galleryModal.branch)}
                    className="flex-1 py-2 px-4 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 font-medium"
                  >
                    🗺️ Cómo llegar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}