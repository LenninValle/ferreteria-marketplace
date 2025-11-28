// src/pages/admin/SubcategoryManagement.tsx - REDISEÑO COMPLETO OPCIÓN A ✨
import { useState, useEffect } from 'react'
import { Search, Plus, Edit, Trash2, X, ChevronDown, ChevronUp, Grid, List } from 'lucide-react'
import useSubcategoryManagement from '../../hooks/useSubcategoryManagement'
import { useAppContext } from '../../contexts/AppContext'
import { Link } from 'react-router-dom'

type ViewMode = 'grouped' | 'list'

const SubcategoryManagement = () => {
  const { 
    subcategories, 
    categories, 
    loading,
    createSubcategory, 
    updateSubcategory, 
    deleteSubcategory,
    updateOrder
  } = useSubcategoryManagement()

  const { hasPermission } = useAppContext()
  const [checkingPermissions, setCheckingPermissions] = useState(true)

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editingSubcategory, setEditingSubcategory] = useState<any>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<any>(null)
  const [viewMode, setViewMode] = useState<ViewMode>('grouped')
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set())
  
  const [formData, setFormData] = useState({
    name: '',
    category_id: '',
    icon: '📦',
    display_order: 1,
    is_active: true
  })

  // Iconos disponibles
  const availableIcons = [
    '🔨', '🪛', '🔩', '⚙️', '🛠️', '🧰', '🔧', '🪚', '🪓', '⛏️',
    '🎨', '🖌️', '🖍️', '✏️', '📏', '📐', '🧱', '🪟', '🚪', '🔑',
    '💡', '🔦', '🕯️', '💧', '🚰', '🚿', '🧴', '🧽', '🧹', '🗑️',
    '📦', '📋', '📌', '📎', '✂️', '🔪', '🪜', '🧯', '🔒', '⚡'
  ]

  useEffect(() => {
    const timer = setTimeout(() => setCheckingPermissions(false), 50)
    return () => clearTimeout(timer)
  }, [])

  // Expandir todas las categorías por defecto al cargar
  useEffect(() => {
    if (categories.length > 0 && expandedCategories.size === 0) {
      setExpandedCategories(new Set(categories.map(c => c.id)))
    }
  }, [categories])

  const filteredSubcategories = subcategories.filter(sub => {
    const matchesSearch = sub.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || sub.category_id === selectedCategory
    return matchesSearch && matchesCategory
  })

  // Agrupar subcategorías por categoría
  const groupedSubcategories = categories.map(category => {
    const subs = filteredSubcategories.filter(sub => sub.category_id === category.id)
    return {
      category,
      subcategories: subs.sort((a, b) => a.display_order - b.display_order)
    }
  }).filter(group => group.subcategories.length > 0)

  // Estadísticas
  const stats = {
    total: subcategories.length,
    active: subcategories.filter(s => s.is_active).length,
    inactive: subcategories.filter(s => !s.is_active).length,
    orphans: subcategories.filter(s => !s.category_id || !categories.find(c => c.id === s.category_id)).length
  }

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev)
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId)
      } else {
        newSet.add(categoryId)
      }
      return newSet
    })
  }

  const expandAll = () => {
    setExpandedCategories(new Set(categories.map(c => c.id)))
  }

  const collapseAll = () => {
    setExpandedCategories(new Set())
  }

  const handleCreate = () => {
    setEditingSubcategory(null)
    setFormData({
      name: '',
      category_id: selectedCategory !== 'all' ? selectedCategory : '',
      icon: '📦',
      display_order: 1,
      is_active: true
    })
    setShowForm(true)
  }

  const handleEdit = (subcategory: any) => {
    setEditingSubcategory(subcategory)
    setFormData({
      name: subcategory.name,
      category_id: subcategory.category_id,
      icon: subcategory.icon || '📦',
      display_order: subcategory.display_order,
      is_active: subcategory.is_active
    })
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.category_id) {
      alert('Por favor completa todos los campos requeridos')
      return
    }

    if (editingSubcategory) {
      await updateSubcategory(editingSubcategory.id, formData)
    } else {
      await createSubcategory(formData)
    }

    setShowForm(false)
    setEditingSubcategory(null)
  }

  const handleDelete = (subcategory: any) => {
    setDeleteConfirm(subcategory)
  }

  const confirmDelete = async () => {
    if (deleteConfirm) {
      const result = await deleteSubcategory(deleteConfirm.id)
      
      if (!result.success) {
        alert(result.error)
      }
      
      setDeleteConfirm(null)
    }
  }

  const moveSubcategory = async (subcategory: any, direction: 'up' | 'down') => {
    const siblings = filteredSubcategories
      .filter(s => s.category_id === subcategory.category_id)
      .sort((a, b) => a.display_order - b.display_order)
    
    const currentIndex = siblings.findIndex(s => s.id === subcategory.id)
    
    if (direction === 'up' && currentIndex > 0) {
      const newOrder = siblings[currentIndex - 1].display_order
      await updateOrder(subcategory.id, newOrder)
    } else if (direction === 'down' && currentIndex < siblings.length - 1) {
      const newOrder = siblings[currentIndex + 1].display_order
      await updateOrder(subcategory.id, newOrder)
    }
  }

  if (checkingPermissions) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!hasPermission('administrator')) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          ❌ Solo los administradores pueden gestionar subcategorías.
        </div>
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
        <span className="text-gray-900 font-medium">Subcategorías</span>
      </nav>
      
      {loading && (
        <div className="bg-white rounded-lg shadow-md p-12 text-center mb-6">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500 text-lg">Cargando subcategorías...</p>
        </div>
      )}

      {!loading && (
        <>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Gestión de Subcategorías</h1>
              <p className="text-gray-600 mt-1">Organiza y administra las subcategorías de productos</p>
            </div>
            
            <button
              onClick={handleCreate}
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-md font-semibold justify-center"
            >
              <Plus size={20} />
              Nueva Subcategoría
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg shadow border">
              <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
              <div className="text-sm text-gray-600">Total Subcategorías</div>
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
              <div className="text-2xl font-bold text-purple-600">{categories.length}</div>
              <div className="text-sm text-gray-600">Categorías Padre</div>
            </div>
          </div>

          {/* Barra de búsqueda y controles */}
          <div className="bg-white rounded-lg shadow-md p-4 mb-6">
            <div className="flex flex-col md:flex-row gap-4 mb-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Buscar subcategorías..."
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
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">📁 Todas las categorías</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                  ))}
                </select>

                {/* Toggle Vista */}
                <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
                  <button
                    onClick={() => setViewMode('grouped')}
                    className={`px-3 py-2 rounded-md transition-colors ${
                      viewMode === 'grouped' 
                        ? 'bg-white text-blue-600 shadow-sm' 
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                    title="Vista agrupada"
                  >
                    <Grid size={20} />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`px-3 py-2 rounded-md transition-colors ${
                      viewMode === 'list' 
                        ? 'bg-white text-blue-600 shadow-sm' 
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                    title="Vista lista"
                  >
                    <List size={20} />
                  </button>
                </div>
              </div>
            </div>

            {/* Expandir/Colapsar todos */}
            {viewMode === 'grouped' && (
              <div className="flex gap-2">
                <button
                  onClick={expandAll}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  Expandir todas
                </button>
                <span className="text-gray-300">|</span>
                <button
                  onClick={collapseAll}
                  className="text-sm text-gray-600 hover:text-gray-700 font-medium"
                >
                  Colapsar todas
                </button>
              </div>
            )}
          </div>

          {/* Contenido según vista */}
          {viewMode === 'grouped' ? (
            /* Vista Agrupada */
            <div className="space-y-4">
              {groupedSubcategories.length === 0 ? (
                <div className="bg-white rounded-lg shadow p-8 text-center">
                  <div className="text-6xl mb-4">🔍</div>
                  <p className="text-gray-500 text-lg">No se encontraron subcategorías</p>
                  <button
                    onClick={() => {
                      setSearchTerm('')
                      setSelectedCategory('all')
                    }}
                    className="mt-4 text-blue-600 hover:text-blue-700 font-semibold"
                  >
                    Limpiar filtros
                  </button>
                </div>
              ) : (
                groupedSubcategories.map(({ category, subcategories: subs }) => (
                  <div key={category.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                    {/* Header de Categoría */}
                    <button
                      onClick={() => toggleCategory(category.id)}
                      className="w-full px-6 py-4 flex items-center justify-between bg-gradient-to-r from-blue-50 to-white hover:from-blue-100 hover:to-blue-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{category.icon}</span>
                        <div className="text-left">
                          <h3 className="font-bold text-lg text-gray-900">{category.name}</h3>
                          <p className="text-sm text-gray-600">
                            {subs.length} subcategoría{subs.length !== 1 ? 's' : ''}
                          </p>
                        </div>
                      </div>
                      {expandedCategories.has(category.id) ? (
                        <ChevronUp className="text-gray-400" size={24} />
                      ) : (
                        <ChevronDown className="text-gray-400" size={24} />
                      )}
                    </button>

                    {/* Subcategorías */}
                    {expandedCategories.has(category.id) && (
                      <div className="divide-y divide-gray-100">
                        {subs.map((sub, index) => (
                          <div
                            key={sub.id}
                            className="px-6 py-4 hover:bg-gray-50 transition-colors flex items-center justify-between gap-4"
                          >
                            <div className="flex items-center gap-4 flex-1 min-w-0">
                              {/* Orden */}
                              <div className="flex flex-col gap-0.5">
                                <button
                                  onClick={() => moveSubcategory(sub, 'up')}
                                  disabled={index === 0}
                                  className="p-1 hover:bg-gray-200 rounded disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                  title="Subir"
                                >
                                  <ChevronUp size={14} />
                                </button>
                                <button
                                  onClick={() => moveSubcategory(sub, 'down')}
                                  disabled={index === subs.length - 1}
                                  className="p-1 hover:bg-gray-200 rounded disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                  title="Bajar"
                                >
                                  <ChevronDown size={14} />
                                </button>
                              </div>

                              {/* Icono y Nombre */}
                              <div className="flex items-center gap-3 flex-1 min-w-0">
                                <span className="text-2xl">{sub.icon}</span>
                                <div className="min-w-0 flex-1">
                                  <h4 className="font-medium text-gray-900 truncate">{sub.name}</h4>
                                  <p className="text-xs text-gray-500">Orden: {sub.display_order}</p>
                                </div>
                              </div>

                              {/* Estado */}
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                                sub.is_active 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-gray-100 text-gray-600'
                              }`}>
                                {sub.is_active ? '✓ Activa' : '✕ Inactiva'}
                              </span>
                            </div>

                            {/* Acciones */}
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleEdit(sub)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                title="Editar"
                              >
                                <Edit size={18} />
                              </button>
                              <button
                                onClick={() => handleDelete(sub)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                                title="Eliminar"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          ) : (
            /* Vista Lista (Tabla tradicional mejorada) */
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Subcategoría
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Categoría Padre
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Orden
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Estado
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredSubcategories.map((sub: any) => (
                      <tr key={sub.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{sub.icon}</span>
                            <span className="font-medium text-gray-900">{sub.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{sub.categories?.icon}</span>
                            <span className="text-sm text-gray-600">{sub.categories?.name || 'Sin categoría'}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-600">{sub.display_order}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            sub.is_active 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {sub.is_active ? 'Activa' : 'Inactiva'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => handleEdit(sub)}
                            className="text-blue-600 hover:text-blue-900 mr-4"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(sub)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredSubcategories.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500 text-lg">No se encontraron subcategorías</p>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Modal de Formulario MEJORADO */}
      {showForm && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => setShowForm(false)}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {editingSubcategory ? 'Editar Subcategoría' : 'Nueva Subcategoría'}
                  </h2>
                  <button
                    onClick={() => setShowForm(false)}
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
                      required
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ej: Martillos"
                    />
                  </div>

                  {/* Categoría Padre */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Categoría Padre *
                    </label>
                    <select
                      required
                      value={formData.category_id}
                      onChange={(e) => setFormData(prev => ({ ...prev, category_id: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Seleccionar categoría</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Icono - Selector Visual */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Icono *
                    </label>
                    <div className="grid grid-cols-10 gap-2 max-h-48 overflow-y-auto p-2 border rounded-lg">
                      {availableIcons.map((icon) => (
                        <button
                          key={icon}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, icon }))}
                          className={`text-2xl p-2 rounded-lg border-2 transition-all hover:scale-110 ${
                            formData.icon === icon
                              ? 'border-blue-600 bg-blue-50 scale-110'
                              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {icon}
                        </button>
                      ))}
                    </div>
                    <div className="mt-2 p-3 bg-blue-50 rounded-lg flex items-center gap-3">
                      <span className="text-4xl">{formData.icon}</span>
                      <div>
                        <p className="text-sm font-medium text-gray-900">Icono seleccionado</p>
                        <p className="text-xs text-gray-600">Aparecerá en la navegación</p>
                      </div>
                    </div>
                  </div>

                  {/* Orden y Estado */}
                  {editingSubcategory && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Orden
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={formData.display_order}
                          onChange={(e) => setFormData(prev => ({ ...prev, display_order: parseInt(e.target.value) }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Estado
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer mt-2">
                          <input
                            type="checkbox"
                            checked={formData.is_active}
                            onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                            className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700">Subcategoría activa</span>
                        </label>
                      </div>
                    </div>
                  )}

                  {/* Botones */}
                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                    >
                      {editingSubcategory ? 'Guardar Cambios' : 'Crear Subcategoría'}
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
                    ¿Estás seguro de que deseas eliminar esta subcategoría?
                  </p>
                  
                  {/* Info de la subcategoría */}
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-3xl">{deleteConfirm.icon}</span>
                      <div>
                        <p className="font-bold text-gray-900">{deleteConfirm.name}</p>
                        <p className="text-sm text-gray-600">
                          {deleteConfirm.categories?.name || 'Sin categoría padre'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800 flex items-start gap-2">
                      <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      <span>
                        Esta acción no se puede deshacer. Los productos asociados a esta subcategoría quedarán sin clasificación.
                      </span>
                    </p>
                  </div>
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
                    className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold"
                  >
                    Sí, eliminar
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

export default SubcategoryManagement