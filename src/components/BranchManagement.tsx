import { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, X, MapPin, Power, PowerOff } from 'lucide-react';
import useBranchManagement from '../hooks/useBranchManagement';
import { useAppContext } from '../contexts/AppContext';
import { Branch } from '../types';

const DAYS_OF_WEEK = [
  { value: 'monday', label: 'Lunes' },
  { value: 'tuesday', label: 'Martes' },
  { value: 'wednesday', label: 'Miércoles' },
  { value: 'thursday', label: 'Jueves' },
  { value: 'friday', label: 'Viernes' },
  { value: 'saturday', label: 'Sábado' },
  { value: 'sunday', label: 'Domingo' }
];

const BranchManagement = () => {
  const { branches, loading, createBranch, updateBranch, deleteBranch, toggleBranchStatus } = useBranchManagement();
  const { hasPermission } = useAppContext();

  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Branch | null>(null);
  const [uploading, setUploading] = useState(false);
  const [checkingPermissions, setCheckingPermissions] = useState(true);

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    district: '',
    phone: '',
    email: '',
    latitude: -12.0464,
    longitude: -77.0428,
    opening_time: '09:00',
    closing_time: '18:00',
    working_days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
    has_delivery: false,
    delivery_cost: 0,
    delivery_radius_km: 5,
    is_active: true,
    image_url: ''
  });

  // Verificar permisos con delay
  useEffect(() => {
    const timer = setTimeout(() => setCheckingPermissions(false), 50);
    return () => clearTimeout(timer);
  }, []);

  const filteredBranches = branches.filter(branch =>
    branch.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    branch.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    branch.district?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreate = () => {
    setEditingBranch(null);
    setFormData({
      name: '',
      address: '',
      district: '',
      phone: '',
      email: '',
      latitude: -12.0464,
      longitude: -77.0428,
      opening_time: '09:00',
      closing_time: '18:00',
      working_days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
      has_delivery: false,
      delivery_cost: 0,
      delivery_radius_km: 5,
      is_active: true,
      image_url: ''
    });
    setShowForm(true);
  };

  const handleEdit = (branch: Branch) => {
    setEditingBranch(branch);
    setFormData({
      name: branch.name,
      address: branch.address || '',
      district: branch.district || '',
      phone: branch.phone || '',
      email: branch.email || '',
      latitude: branch.latitude,
      longitude: branch.longitude,
      opening_time: branch.opening_time || '09:00',
      closing_time: branch.closing_time || '18:00',
      working_days: branch.working_days || [],
      has_delivery: branch.has_delivery,
      delivery_cost: branch.delivery_cost,
      delivery_radius_km: branch.delivery_radius_km || 5,
      is_active: branch.is_active,
      image_url: branch.image_url || ''
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);

    try {
      const branchData = {
        ...formData,
        delivery_cost: parseFloat(formData.delivery_cost.toString()),
        delivery_radius_km: parseFloat(formData.delivery_radius_km?.toString() || '5')
      };

      let result;
      if (editingBranch) {
        result = await updateBranch(editingBranch.id, branchData);
      } else {
        result = await createBranch(branchData);
      }

      if (result.success) {
        setShowForm(false);
        setEditingBranch(null);
        alert(editingBranch ? '✅ Sucursal actualizada' : '✅ Sucursal creada');
      } else {
        alert(`❌ Error: ${result.error}`);
      }
    } catch (error) {
      console.error('Error guardando sucursal:', error);
      alert('Error al guardar la sucursal');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = (branch: Branch) => {
    setDeleteConfirm(branch);
  };

  const confirmDelete = async () => {
    if (deleteConfirm) {
      const result = await deleteBranch(deleteConfirm.id);
      if (result.success) {
        alert('✅ Sucursal eliminada');
      } else {
        alert(`❌ ${result.error}`);
      }
      setDeleteConfirm(null);
    }
  };

  const handleToggleStatus = async (branch: Branch) => {
    const result = await toggleBranchStatus(branch.id, !branch.is_active);
    if (result.success) {
      alert(`✅ Sucursal ${!branch.is_active ? 'activada' : 'desactivada'}`);
    }
  };

  const toggleDay = (day: string) => {
    setFormData(prev => ({
      ...prev,
      working_days: prev.working_days.includes(day)
        ? prev.working_days.filter(d => d !== day)
        : [...prev.working_days, day]
    }));
  };

// Mostrar loading mientras verifica permisos
  if (checkingPermissions) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Verificar permisos
  if (!hasPermission('administrator')) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          ❌ Solo los administradores pueden gestionar sucursales.
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        {loading && (
          <div className="bg-white rounded-lg shadow-md p-12 text-center mb-6">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
            <p className="text-gray-500 text-lg">Cargando sucursales...</p>
          </div>
        )}

        {!loading && (
          <>
            <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-6">
              {/* Breadcrumb Mejorado */}
              <nav className="mb-4 flex items-center gap-2 text-sm">
                <button
                  onClick={() => window.location.href = '/admin'}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Dashboard
                </button>
                <span className="text-gray-400">›</span>
                <span className="text-gray-900 font-medium">Categorías</span>
              </nav>              
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="min-w-0">
                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800 truncate">
                      Gestión de Sucursales
                    </h1>
                    <p className="text-sm sm:text-base text-gray-600 mt-1">
                      {branches.length} sucursales totales • {branches.filter(b => b.is_active).length} activas
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleCreate}
                  className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 sm:px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors shadow-md w-full sm:w-auto whitespace-nowrap"
                >
                  <Plus size={20} />
                  <span>Nueva Sucursal</span>
                </button>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Buscar por nombre, dirección o distrito..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {filteredBranches.map(branch => (
                <div
                  key={branch.id}
                  className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow"
                >
                  <div className="h-40 bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center relative">
                    {branch.image_url ? (
                      <img src={branch.image_url} alt={branch.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-6xl">🏪</span>
                    )}

                    <div className="absolute top-3 right-3">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                          branch.is_active
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-500 text-white'
                        }`}
                      >
                        {branch.is_active ? 'ACTIVA' : 'INACTIVA'}
                      </span>
                    </div>
                  </div>

                  <div className="p-4">
                    <h3 className="text-lg font-bold text-gray-800 mb-2 truncate">{branch.name}</h3>

                    <div className="space-y-2 text-sm text-gray-600 mb-4">
                      <div className="flex items-start">
                        <MapPin size={16} className="mr-2 flex-shrink-0 mt-0.5" />
                        <span className="flex-1">{branch.address}</span>
                      </div>

                      {branch.district && (
                        <div className="flex items-center">
                          <span className="mr-2">📍</span>
                          <span>{branch.district}</span>
                        </div>
                      )}

                      {branch.phone && (
                        <div className="flex items-center">
                          <span className="mr-2">📞</span>
                          <span>{branch.phone}</span>
                        </div>
                      )}

                      {branch.has_delivery && (
                        <div className="flex items-center">
                          <span className="mr-2">🚚</span>
                          <span>Delivery: S/. {branch.delivery_cost}</span>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleEdit(branch)}
                        className="flex items-center justify-center gap-2 bg-blue-50 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-100 transition-colors text-sm"
                      >
                        <Edit size={16} />
                        Editar
                      </button>

                      <button
                        onClick={() => handleToggleStatus(branch)}
                        className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-colors text-sm ${
                          branch.is_active
                            ? 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                            : 'bg-green-50 text-green-600 hover:bg-green-100'
                        }`}
                      >
                        {branch.is_active ? <PowerOff size={16} /> : <Power size={16} />}
                        {branch.is_active ? 'Desactivar' : 'Activar'}
                      </button>

                      <button
                        onClick={() => handleDelete(branch)}
                        className="col-span-2 flex items-center justify-center gap-2 bg-red-50 text-red-600 px-3 py-2 rounded-lg hover:bg-red-100 transition-colors text-sm"
                      >
                        <Trash2 size={16} />
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredBranches.length === 0 && (
              <div className="bg-white rounded-lg shadow-md p-12 text-center">
                <p className="text-gray-500 text-lg">No se encontraron sucursales</p>
              </div>
            )}
          </>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full my-8">
            <div className="p-4 sm:p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
                  {editingBranch ? 'Editar Sucursal' : 'Nueva Sucursal'}
                </h2>
                <button
                  onClick={() => setShowForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                  disabled={uploading}
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nombre de la Sucursal *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      placeholder="Ej: Sucursal Lima Centro"
                      disabled={uploading}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Dirección *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.address}
                      onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      placeholder="Ej: Av. Abancay 123"
                      disabled={uploading}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Distrito
                    </label>
                    <input
                      type="text"
                      value={formData.district}
                      onChange={(e) => setFormData(prev => ({ ...prev, district: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      placeholder="Ej: San Isidro"
                      disabled={uploading}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Teléfono
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      placeholder="Ej: (01) 234-5678"
                      disabled={uploading}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      placeholder="sucursal@ejemplo.com"
                      disabled={uploading}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Latitud *
                    </label>
                    <input
                      type="number"
                      required
                      step="0.000001"
                      value={formData.latitude}
                      onChange={(e) => setFormData(prev => ({ ...prev, latitude: parseFloat(e.target.value) }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      disabled={uploading}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Longitud *
                    </label>
                    <input
                      type="number"
                      required
                      step="0.000001"
                      value={formData.longitude}
                      onChange={(e) => setFormData(prev => ({ ...prev, longitude: parseFloat(e.target.value) }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      disabled={uploading}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Hora de Apertura
                    </label>
                    <input
                      type="time"
                      value={formData.opening_time}
                      onChange={(e) => setFormData(prev => ({ ...prev, opening_time: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      disabled={uploading}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Hora de Cierre
                    </label>
                    <input
                      type="time"
                      value={formData.closing_time}
                      onChange={(e) => setFormData(prev => ({ ...prev, closing_time: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      disabled={uploading}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Días Laborales
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {DAYS_OF_WEEK.map(day => (
                        <button
                          key={day.value}
                          type="button"
                          onClick={() => toggleDay(day.value)}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                            formData.working_days.includes(day.value)
                              ? 'bg-indigo-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                          disabled={uploading}
                        >
                          {day.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.has_delivery}
                        onChange={(e) => setFormData(prev => ({ ...prev, has_delivery: e.target.checked }))}
                        className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                        disabled={uploading}
                      />
                      <span className="text-sm font-medium text-gray-700">Ofrece servicio de delivery</span>
                    </label>
                  </div>

                  {formData.has_delivery && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Costo de Delivery (S/.)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.delivery_cost}
                          onChange={(e) => setFormData(prev => ({ ...prev, delivery_cost: parseFloat(e.target.value) }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                          disabled={uploading}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Radio de Delivery (km)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          value={formData.delivery_radius_km}
                          onChange={(e) => setFormData(prev => ({ ...prev, delivery_radius_km: parseFloat(e.target.value) }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                          disabled={uploading}
                        />
                      </div>
                    </>
                  )}
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                    disabled={uploading}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                    disabled={uploading}
                  >
                    {uploading ? 'Guardando...' : (editingBranch ? 'Guardar Cambios' : 'Crear Sucursal')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Confirmar Eliminación</h3>
            <p className="text-gray-600 mb-6">
              ¿Estás seguro de eliminar <strong>{deleteConfirm.name}</strong>? Esta acción no se puede deshacer.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BranchManagement;