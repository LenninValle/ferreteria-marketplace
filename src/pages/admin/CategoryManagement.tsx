// src/pages/admin/CategoryManagement.tsx - REDISEÑO COMPLETO OPCIÓN A ✨
import { useState, useEffect } from 'react'
import { useAppContext } from '../../contexts/AppContext'
import { useToast } from '../../contexts/ToastContext'
import { Link, useNavigate } from 'react-router-dom'
import { Search, Plus, Edit, Trash2, X, ChevronUp, ChevronDown, Grid, List, Package } from 'lucide-react'

interface Category {
  id: string
  name: string
  description?: string
  icon: string
  display_order: number
  is_active: boolean
  created_at: string
  updated_at: string
  product_count?: number
  subcategory_count?: number
}

type ViewMode = 'cards' | 'table'

export default function CategoryManagement() {
  const { supabase, hasPermission } = useAppContext()
  const { success, error: showError } = useToast()
  const navigate = useNavigate()
  
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [checkingPermissions, setCheckingPermissions] = useState(true)
  const [deleteConfirm, setDeleteConfirm] = useState<Category | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>('cards')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: '📦',
    display_order: 0,
    is_active: true
  })

  // Iconos disponibles (expandidos)
  const availableIcons = [
    '🔨', '🎨', '⚡', '🏗️', '🚰', '🔧', '🌱', '🔒', '💡', '🧴',
    '🪛', '🔩', '🪚', '⚙️', '🛠️', '🧰', '🔍', '🔨', '🪜', '🧱',
    '🪟', '🚪', '🔑', '🧯', '📦', '🏷️', '✂️', '📌', '🖇️', '📍',
    '🎯', '🧲', '⛓️', '🪝', '📏', '📐', '🖌️', '🖍️', '✏️', '🗑️',
    '🧹', '🧽', '🪣', '🧼', '💧', '🚿', '🔦', '🕯️', '🪔', '📻'
  ]

  useEffect(() => {
    const timer = setTimeout(() => setCheckingPermissions(false), 50)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!checkingPermissions) {
      loadCategories()
    }
  }, [checkingPermissions])

  const loadCategories = async () => {
    try {
      setLoading(true)
      
      // Cargar categorías
      const { data: categoriesData, error: categoriesError } = await supabase
        .from('categories')
        .select('*')
        .order('display_order')

      if (categoriesError) throw categoriesError

      // Contar productos por categoría
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('id, category')

      if (productsError) throw productsError

      // Contar subcategorías por categoría
      const { data: subcategoriesData, error: subcategoriesError } = await supabase
        .from('subcategories')
        .select('id, category_id')

      if (subcategoriesError) throw subcategoriesError

      // Mapear conteos
      const productCountMap = new Map<string, number>()
      productsData?.forEach(product => {
        const count = productCountMap.get(product.category) || 0
        productCountMap.set(product.category, count + 1)
      })

      const subcategoryCountMap = new Map<string, number>()
      subcategoriesData?.forEach(sub => {
        const count = subcategoryCountMap.get(sub.category_id) || 0
        subcategoryCountMap.set(sub.category_id, count + 1)
      })

      // Combinar datos
      const categoriesWithCount = categoriesData?.map(cat => ({
        ...cat,
        product_count: productCountMap.get(cat.name) || 0,
        subcategory_count: subcategoryCountMap.get(cat.id) || 0
      }))

      setCategories(categoriesWithCount || [])
    } catch (err) {
      console.error('Error loading categories:', err)
      showError('Error al cargar categorías')
    } finally {
      setLoading(false)
    }
  }

  // Filtrado
  const filteredCategories = categories.filter(cat => {
    const matchesSearch = cat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         cat.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && cat.is_active) ||
                         (statusFilter === 'inactive' && !cat.is_active)
    return matchesSearch && matchesStatus
  })

  // Estadísticas
  const stats = {
    total: categories.length,
    active: categories.filter(c => c.is_active).length,
    inactive: categories.filter(c => !c.is_active).length,
    totalProducts: categories.reduce((sum, c) => sum + (c.product_count || 0), 0)
  }

  const openModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category)
      setFormData({
        name: category.name,
        description: category.description || '',
        icon: category.icon,
        display_order: category.display_order,
        is_active: category.is_active
      })
    } else {
      setEditingCategory(null)
      setFormData({
        name: '',
        description: '',
        icon: '📦',
        display_order: categories.length,
        is_active: true
      })
    }
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingCategory(null)
    setFormData({
      name: '',
      description: '',
      icon: '📦',
      display_order: 0,
      is_active: true
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      showError('El nombre es requerido')
      return
    }

    try {
      if (editingCategory) {
        // Actualizar
        const { error } = await supabase
          .from('categories')
          .update({
            name: formData.name.trim(),
            description: formData.description.trim() || null,
            icon: formData.icon,
            display_order: formData.display_order,
            is_active: formData.is_active
          })
          .eq('id', editingCategory.id)

        if (error) throw error

        // Actualizar productos con la categoría antigua
        if (editingCategory.name !== formData.name.trim()) {
          const { error: updateError } = await supabase
            .from('products')
            .update({ category: formData.name.trim() })
            .eq('category', editingCategory.name)

          if (updateError) throw updateError
        }

        success('✅ Categoría actualizada correctamente')
      } else {
        // Crear nueva
        const { error } = await supabase
          .from('categories')
          .insert([{
            name: formData.name.trim(),
            description: formData.description.trim() || null,
            icon: formData.icon,
            display_order: formData.display_order,
            is_active: formData.is_active
          }])

        if (error) throw error
        success('✅ Categoría creada correctamente')
      }

      closeModal()
      loadCategories()
    } catch (err: any) {
      console.error('Error saving category:', err)
      if (err.code === '23505') {
        showError('Ya existe una categoría con ese nombre')
      } else {
        showError('Error al guardar categoría')
      }
    }
  }

  const handleDelete = (category: Category) => {
    setDeleteConfirm(category)
  }

  const confirmDelete = async () => {
    if (!deleteConfirm) return

    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', deleteConfirm.id)

      if (error) throw error

      success('✅ Categoría eliminada')
      setDeleteConfirm(null)
      loadCategories()
    } catch (err) {
      console.error('Error deleting category:', err)
      showError('Error al eliminar categoría')
    }
  }

  const toggleActive = async (category: Category) => {
    try {
      const { error } = await supabase
        .from('categories')
        .update({ is_active: !category.is_active })
        .eq('id', category.id)

      if (error) throw error

      success(category.is_active ? '✅ Categoría desactivada' : '✅ Categoría activada')
      loadCategories()
    } catch (err) {
      console.error('Error toggling category:', err)
      showError('Error al cambiar estado')
    }
  }

  const moveCategory = async (category: Category, direction: 'up' | 'down') => {
    const sorted = [...categories].sort((a, b) => a.display_order - b.display_order)
    const currentIndex = sorted.findIndex(c => c.id === category.id)

    if (direction === 'up' && currentIndex > 0) {
      const targetCategory = sorted[currentIndex - 1]
      
      await supabase
        .from('categories')
        .update({ display_order: targetCategory.display_order })
        .eq('id', category.id)
      
      await supabase
        .from('categories')
        .update({ display_order: category.display_order })
        .eq('id', targetCategory.id)
      
      loadCategories()
    } else if (direction === 'down' && currentIndex < sorted.length - 1) {
      const targetCategory = sorted[currentIndex + 1]
      
      await supabase
        .from('categories')
        .update({ display_order: targetCategory.display_order })
        .eq('id', category.id)
      
      await supabase
        .from('categories')
        .update({ display_order: category.display_order })
        .eq('id', targetCategory.id)
      
      loadCategories()
    }
  }

  const goToSubcategories = (categoryId: string) => {
    navigate('/admin/subcategories', { state: { categoryId } })
  }

  if (checkingPermissions) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!hasPermission('administrator') && !hasPermission('manager')) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          ❌ Solo los administradores y managers pueden gestionar categorías.
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm">
        <Link to="/admin" className="text-blue-600 hover:text-blue-700 font-medium">
          Dashboard
        </Link>
        <span className="text-gray-400">›</span>
        <span className="text-gray-900 font-medium">Categorías</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Gestión de Categorías</h1>
          <p className="text-gray-600 mt-1">Organiza y administra las categorías principales de productos</p>
        </div>
        <button
          onClick={() => openModal()}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2 justify-center shadow-md"
        >
          <Plus size={20} />
          Nueva Categoría
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
          <div className="text-sm text-gray-600">Total Categorías</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="text-2xl font-bold text-green-600">{stats.active}</div>
          <div className="text-sm text-gray-600">Activas</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="text-2xl font-bold text-gray-600">{stats.inactive}</div>
          <div className="text-sm text-gray-600">Inactivas</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="text-2xl font-bold text-purple-600">{stats.totalProducts}</div>
          <div className="text-sm text-gray-600">Total Productos</div>
        </div>
      </div>

      {/* Barra de búsqueda y controles */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Buscar categorías..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">📁 Todas</option>
              <option value="active">✅ Solo activas</option>
              <option value="inactive">❌ Solo inactivas</option>
            </select>

            {/* Toggle Vista */}
            <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => setViewMode('cards')}
                className={`px-3 py-2 rounded-md transition-colors ${
                  viewMode === 'cards' 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                title="Vista de tarjetas"
              >
                <Grid size={20} />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`px-3 py-2 rounded-md transition-colors ${
                  viewMode === 'table' 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                title="Vista de tabla"
              >
                <List size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido según vista */}
      {filteredCategories.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <div className="text-6xl mb-4">📦</div>
          <p className="text-gray-500 text-lg mb-2">No se encontraron categorías</p>
          {searchTerm || statusFilter !== 'all' ? (
            <button
              onClick={() => {
                setSearchTerm('')
                setStatusFilter('all')
              }}
              className="mt-4 text-blue-600 hover:text-blue-700 font-semibold"
            >
              Limpiar filtros
            </button>
          ) : (
            <button
              onClick={() => openModal()}
              className="mt-4 text-blue-600 hover:text-blue-700 font-semibold"
            >
              Crear primera categoría
            </button>
          )}
        </div>
      ) : viewMode === 'cards' ? (
        /* Vista Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCategories.map((category, index) => (
            <div
              key={category.id}
              className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all overflow-hidden border border-gray-200"
            >
              {/* Header del Card */}
              <div className="bg-gradient-to-r from-blue-50 to-white p-6 border-b">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-5xl">{category.icon}</span>
                    <div>
                      <h3 className="font-bold text-lg text-gray-900">{category.name}</h3>
                      <p className="text-xs text-gray-500">Orden: {category.display_order}</p>
                    </div>
                  </div>

                  {/* Controles de orden */}
                  <div className="flex flex-col gap-0.5">
                    <button
                      onClick={() => moveCategory(category, 'up')}
                      disabled={index === 0}
                      className="p-1.5 hover:bg-blue-100 rounded disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      title="Subir"
                    >
                      <ChevronUp size={16} />
                    </button>
                    <button
                      onClick={() => moveCategory(category, 'down')}
                      disabled={index === filteredCategories.length - 1}
                      className="p-1.5 hover:bg-blue-100 rounded disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      title="Bajar"
                    >
                      <ChevronDown size={16} />
                    </button>
                  </div>
                </div>

                {category.description && (
                  <p className="text-sm text-gray-600 line-clamp-2">{category.description}</p>
                )}
              </div>

              {/* Stats del Card */}
              <div className="p-4 bg-gray-50">
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="text-center p-2 bg-white rounded border">
                    <div className="text-lg font-bold text-blue-600">{category.subcategory_count || 0}</div>
                    <div className="text-xs text-gray-600">Subcategorías</div>
                  </div>
                  <div className="text-center p-2 bg-white rounded border">
                    <div className="text-lg font-bold text-green-600">{category.product_count || 0}</div>
                    <div className="text-xs text-gray-600">Productos</div>
                  </div>
                </div>

                {/* Estado */}
                <button
                  onClick={() => toggleActive(category)}
                  className={`w-full px-3 py-2 rounded-lg font-medium text-sm transition-all mb-3 ${
                    category.is_active
                      ? 'bg-green-100 text-green-800 hover:bg-green-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {category.is_active ? '✓ Activa' : '✕ Inactiva'} (click para cambiar)
                </button>

                {/* Acciones */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => goToSubcategories(category.id)}
                    className="p-2 text-purple-600 hover:bg-purple-50 rounded transition-colors flex items-center justify-center"
                    title="Ver subcategorías"
                  >
                    <Package size={18} />
                  </button>
                  <button
                    onClick={() => openModal(category)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors flex items-center justify-center"
                    title="Editar"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(category)}
                    disabled={(category.product_count || 0) > 0}
                    className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center"
                    title={(category.product_count || 0) > 0 ? 'No se puede eliminar: tiene productos' : 'Eliminar'}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Vista Tabla */
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Orden</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Categoría</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden sm:table-cell">Descripción</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subcats</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Productos</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredCategories.map((category, index) => (
                  <tr key={category.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <span className="text-sm text-gray-600">{category.display_order}</span>
                        <div className="flex flex-col ml-2">
                          <button
                            onClick={() => moveCategory(category, 'up')}
                            disabled={index === 0}
                            className="p-0.5 hover:bg-gray-200 rounded disabled:opacity-30"
                          >
                            <ChevronUp size={14} />
                          </button>
                          <button
                            onClick={() => moveCategory(category, 'down')}
                            disabled={index === filteredCategories.length - 1}
                            className="p-0.5 hover:bg-gray-200 rounded disabled:opacity-30"
                          >
                            <ChevronDown size={14} />
                          </button>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{category.icon}</span>
                        <span className="font-medium text-gray-900">{category.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500 hidden sm:table-cell max-w-xs truncate">
                      {category.description || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => goToSubcategories(category.id)}
                        className="px-2 py-1 text-xs font-semibold rounded bg-purple-100 text-purple-800 hover:bg-purple-200 transition-colors"
                      >
                        {category.subcategory_count || 0} →
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs font-semibold rounded ${
                        (category.product_count || 0) > 0 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {category.product_count || 0}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleActive(category)}
                        className={`px-2 py-1 text-xs font-semibold rounded transition-colors ${
                          category.is_active
                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {category.is_active ? 'Activa' : 'Inactiva'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openModal(category)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title="Editar"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(category)}
                          disabled={(category.product_count || 0) > 0}
                          className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          title={(category.product_count || 0) > 0 ? 'No se puede eliminar: tiene productos' : 'Eliminar'}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal de Creación/Edición */}
      {isModalOpen && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 z-40"
            onClick={closeModal}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {editingCategory ? 'Editar Categoría' : 'Nueva Categoría'}
                  </h2>
                  <button
                    onClick={closeModal}
                    className="p-2 hover:bg-gray-100 rounded transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Nombre */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nombre *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Ej: Herramientas Eléctricas"
                      required
                    />
                  </div>

                  {/* Descripción */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Descripción
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      rows={3}
                      placeholder="Descripción opcional de la categoría"
                    />
                  </div>

                  {/* Icono - Selector Visual */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Icono *
                    </label>
                    <div className="grid grid-cols-10 gap-2 max-h-48 overflow-y-auto p-2 border rounded-lg bg-gray-50">
                      {availableIcons.map((icon) => (
                        <button
                          key={icon}
                          type="button"
                          onClick={() => setFormData({ ...formData, icon })}
                          className={`text-2xl p-2 rounded-lg border-2 transition-all hover:scale-110 ${
                            formData.icon === icon
                              ? 'border-blue-600 bg-blue-50 scale-110 shadow-md'
                              : 'border-gray-200 hover:border-gray-300 hover:bg-white'
                          }`}
                        >
                          {icon}
                        </button>
                      ))}
                    </div>
                    <div className="mt-3 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                      <div className="flex items-center gap-4">
                        <div className="flex-shrink-0">
                          <div className="w-16 h-16 bg-white rounded-lg shadow-sm flex items-center justify-center border-2 border-blue-200">
                            <span className="text-4xl">{formData.icon}</span>
                          </div>
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-gray-900">Icono seleccionado</p>
                          <p className="text-xs text-gray-600 mt-0.5">
                            Así aparecerá en la navegación y menús
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Orden y Estado */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Orden de visualización
                      </label>
                      <input
                        type="number"
                        value={formData.display_order}
                        onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        min="0"
                      />
                      <p className="text-xs text-gray-500 mt-1">Número de orden en el menú</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Estado
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer mt-2 p-3 bg-gray-50 rounded-lg border hover:bg-gray-100 transition-colors">
                        <input
                          type="checkbox"
                          checked={formData.is_active}
                          onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                          className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm font-medium text-gray-700">
                          {formData.is_active ? '✓ Categoría activa' : '✕ Categoría inactiva'}
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Preview Card */}
                  {editingCategory && (
                    <div className="p-4 bg-gray-50 rounded-lg border">
                      <p className="text-xs font-medium text-gray-500 uppercase mb-2">Vista previa</p>
                      <div className="bg-white rounded-lg p-3 border shadow-sm">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{formData.icon}</span>
                          <div>
                            <p className="font-bold text-gray-900">{formData.name || 'Nombre de categoría'}</p>
                            {formData.description && (
                              <p className="text-xs text-gray-600 mt-0.5">{formData.description}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Botones */}
                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-md"
                    >
                      {editingCategory ? 'Guardar Cambios' : 'Crear Categoría'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Modal de Confirmación de Eliminación MEJORADO */}
      {deleteConfirm && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => setDeleteConfirm(null)}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
              <div className="p-6">
                {/* Icono de advertencia */}
                <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full">
                  <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-2 text-center">
                  Confirmar Eliminación
                </h3>
                
                <div className="mb-6">
                  <p className="text-gray-600 text-center mb-4">
                    ¿Estás seguro de que deseas eliminar esta categoría?
                  </p>
                  
                  {/* Info de la categoría */}
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-4xl">{deleteConfirm.icon}</span>
                      <div>
                        <p className="font-bold text-gray-900 text-lg">{deleteConfirm.name}</p>
                        {deleteConfirm.description && (
                          <p className="text-sm text-gray-600 mt-0.5">{deleteConfirm.description}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-3 border-t">
                      <div className="text-center">
                        <div className="text-lg font-bold text-purple-600">{deleteConfirm.subcategory_count || 0}</div>
                        <div className="text-xs text-gray-600">Subcategorías</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-green-600">{deleteConfirm.product_count || 0}</div>
                        <div className="text-xs text-gray-600">Productos</div>
                      </div>
                    </div>
                  </div>

                  {/* Advertencias */}
                  {(deleteConfirm.product_count || 0) > 0 && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-800 flex items-start gap-2">
                        <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        <span>
                          <strong>No se puede eliminar:</strong> Esta categoría tiene {deleteConfirm.product_count} producto(s) asociado(s). 
                          Debes reasignar o eliminar los productos primero.
                        </span>
                      </p>
                    </div>
                  )}

                  {(deleteConfirm.subcategory_count || 0) > 0 && (deleteConfirm.product_count || 0) === 0 && (
                    <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800 flex items-start gap-2">
                        <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        <span>
                          Esta categoría tiene {deleteConfirm.subcategory_count} subcategoría(s). También se eliminarán.
                        </span>
                      </p>
                    </div>
                  )}

                  {(deleteConfirm.product_count || 0) === 0 && (deleteConfirm.subcategory_count || 0) === 0 && (
                    <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800 flex items-start gap-2">
                        <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        <span>
                          Esta acción no se puede deshacer.
                        </span>
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setDeleteConfirm(null)}
                    className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={confirmDelete}
                    disabled={(deleteConfirm.product_count || 0) > 0}
                    className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {(deleteConfirm.product_count || 0) > 0 ? 'No se puede eliminar' : 'Sí, eliminar'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}