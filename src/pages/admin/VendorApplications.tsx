// src/pages/admin/VendorApplications.tsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle, XCircle, Clock, Eye, Store, Mail, Phone, MapPin, Calendar, TrendingUp, FileText, ArrowLeft } from 'lucide-react'
import useVendorApplications from '../../hooks/useVendorApplications'
import { useToast } from '../../contexts/ToastContext'
import { VendorApplication } from '../../types'

export default function VendorApplications() {
    const { applications, loading, approveApplication, rejectApplication, refreshApplications } = useVendorApplications()
    const { success, error: showError } = useToast()
    const [selectedApplication, setSelectedApplication] = useState<VendorApplication | null>(null)
    const [showRejectModal, setShowRejectModal] = useState(false)
    const [rejectionReason, setRejectionReason] = useState('')
    const [processingId, setProcessingId] = useState<string | null>(null)
    const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all')

    const filteredApplications = applications.filter(app => {
        if (filterStatus === 'all') return true
        return app.status === filterStatus
    })

    const handleApprove = async (applicationId: string) => {
        if (!confirm('¿Estás seguro de aprobar esta solicitud? Se creará automáticamente una nueva ferretería.')) {
            return
        }

        setProcessingId(applicationId)
        const result = await approveApplication(applicationId)
        setProcessingId(null)

        if (result.success) {
            success('¡Solicitud aprobada! La ferretería ha sido creada exitosamente.')
            setSelectedApplication(null)
            refreshApplications()
        } else {
            showError(result.error || 'Error al aprobar la solicitud')
        }
    }

    const handleReject = async () => {
        if (!selectedApplication || !rejectionReason.trim()) {
            showError('Debes proporcionar una razón para el rechazo')
            return
        }

        setProcessingId(selectedApplication.id)
        const result = await rejectApplication(selectedApplication.id, rejectionReason)
        setProcessingId(null)

        if (result.success) {
            success('Solicitud rechazada')
            setShowRejectModal(false)
            setRejectionReason('')
            setSelectedApplication(null)
            refreshApplications()
        } else {
            showError(result.error || 'Error al rechazar la solicitud')
        }
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'pending':
                return (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                        <Clock className="w-4 h-4" />
                        Pendiente
                    </span>
                )
            case 'approved':
                return (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                        <CheckCircle className="w-4 h-4" />
                        Aprobada
                    </span>
                )
            case 'rejected':
                return (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                        <XCircle className="w-4 h-4" />
                        Rechazada
                    </span>
                )
            default:
                return null
        }
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('es-PE', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Cargando solicitudes...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-7xl mx-auto">
            {/* Botón de regreso */}
            <Link
                to="/admin"
                className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 font-medium transition-colors"
            >
                <ArrowLeft className="w-5 h-5" />
                Volver al Dashboard
            </Link>

            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Solicitudes de Ferreterías</h1>
                <p className="text-gray-600">Gestiona las solicitudes de nuevas ferreterías para unirse al marketplace</p>
            </div>

            {/* Filtros */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={() => setFilterStatus('all')}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${filterStatus === 'all'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                    >
                        Todas ({applications.length})
                    </button>
                    <button
                        onClick={() => setFilterStatus('pending')}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${filterStatus === 'pending'
                            ? 'bg-yellow-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                    >
                        Pendientes ({applications.filter(a => a.status === 'pending').length})
                    </button>
                    <button
                        onClick={() => setFilterStatus('approved')}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${filterStatus === 'approved'
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                    >
                        Aprobadas ({applications.filter(a => a.status === 'approved').length})
                    </button>
                    <button
                        onClick={() => setFilterStatus('rejected')}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${filterStatus === 'rejected'
                            ? 'bg-red-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                    >
                        Rechazadas ({applications.filter(a => a.status === 'rejected').length})
                    </button>
                </div>
            </div>

            {/* Lista de solicitudes */}
            {filteredApplications.length === 0 ? (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                    <Store className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No hay solicitudes</h3>
                    <p className="text-gray-600">
                        {filterStatus === 'all'
                            ? 'Aún no hay solicitudes de ferreterías'
                            : `No hay solicitudes ${filterStatus === 'pending' ? 'pendientes' : filterStatus === 'approved' ? 'aprobadas' : 'rechazadas'}`
                        }
                    </p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {filteredApplications.map((application) => (
                        <div
                            key={application.id}
                            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="text-xl font-bold text-gray-900">{application.business_name}</h3>
                                        {getStatusBadge(application.status)}
                                    </div>
                                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-4 h-4" />
                                            {formatDate(application.created_at)}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Mail className="w-4 h-4" />
                                            {application.email}
                                        </span>
                                        {application.phone && (
                                            <span className="flex items-center gap-1">
                                                <Phone className="w-4 h-4" />
                                                {application.phone}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedApplication(application)}
                                    className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors font-medium"
                                >
                                    <Eye className="w-4 h-4" />
                                    Ver Detalles
                                </button>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-100">
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">RUC</p>
                                    <p className="font-medium text-gray-900">{application.ruc}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Distrito</p>
                                    <p className="font-medium text-gray-900">{application.district || 'N/A'}</p>
                                </div>
                                {application.years_in_business !== undefined && application.years_in_business > 0 && (
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1">Años en operación</p>
                                        <p className="font-medium text-gray-900">{application.years_in_business} años</p>
                                    </div>
                                )}
                                {application.number_of_employees !== undefined && application.number_of_employees > 0 && (
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1">Empleados</p>
                                        <p className="font-medium text-gray-900">{application.number_of_employees}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal de detalles */}
            {selectedApplication && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full my-8">
                        <div className="p-6 border-b border-gray-200">
                            <div className="flex items-start justify-between">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedApplication.business_name}</h2>
                                    {getStatusBadge(selectedApplication.status)}
                                </div>
                                <button
                                    onClick={() => setSelectedApplication(null)}
                                    className="text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
                            {/* Información del Negocio */}
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <Store className="w-5 h-5 text-blue-600" />
                                    Información del Negocio
                                </h3>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-500 mb-1">RUC</p>
                                        <p className="font-medium text-gray-900">{selectedApplication.ruc}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500 mb-1">Representante Legal</p>
                                        <p className="font-medium text-gray-900">{selectedApplication.legal_representative}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Contacto */}
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <Mail className="w-5 h-5 text-blue-600" />
                                    Información de Contacto
                                </h3>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-500 mb-1">Email</p>
                                        <p className="font-medium text-gray-900">{selectedApplication.email}</p>
                                    </div>
                                    {selectedApplication.phone && (
                                        <div>
                                            <p className="text-sm text-gray-500 mb-1">Teléfono</p>
                                            <p className="font-medium text-gray-900">{selectedApplication.phone}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Ubicación */}
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <MapPin className="w-5 h-5 text-blue-600" />
                                    Ubicación
                                </h3>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <p className="text-sm text-gray-500 mb-1">Dirección</p>
                                        <p className="font-medium text-gray-900">{selectedApplication.address}</p>
                                    </div>
                                    {selectedApplication.district && (
                                        <div>
                                            <p className="text-sm text-gray-500 mb-1">Distrito</p>
                                            <p className="font-medium text-gray-900">{selectedApplication.district}</p>
                                        </div>
                                    )}
                                    {selectedApplication.city && (
                                        <div>
                                            <p className="text-sm text-gray-500 mb-1">Ciudad</p>
                                            <p className="font-medium text-gray-900">{selectedApplication.city}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Información Adicional */}
                            {(selectedApplication.years_in_business || selectedApplication.number_of_employees || selectedApplication.estimated_monthly_sales) && (
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                        <TrendingUp className="w-5 h-5 text-blue-600" />
                                        Información del Negocio
                                    </h3>
                                    <div className="grid md:grid-cols-3 gap-4">
                                        {selectedApplication.years_in_business !== undefined && selectedApplication.years_in_business > 0 && (
                                            <div>
                                                <p className="text-sm text-gray-500 mb-1">Años en el Negocio</p>
                                                <p className="font-medium text-gray-900">{selectedApplication.years_in_business} años</p>
                                            </div>
                                        )}
                                        {selectedApplication.number_of_employees !== undefined && selectedApplication.number_of_employees > 0 && (
                                            <div>
                                                <p className="text-sm text-gray-500 mb-1">Número de Empleados</p>
                                                <p className="font-medium text-gray-900">{selectedApplication.number_of_employees}</p>
                                            </div>
                                        )}
                                        {selectedApplication.estimated_monthly_sales !== undefined && selectedApplication.estimated_monthly_sales > 0 && (
                                            <div>
                                                <p className="text-sm text-gray-500 mb-1">Ventas Mensuales Estimadas</p>
                                                <p className="font-medium text-gray-900">S/. {selectedApplication.estimated_monthly_sales.toLocaleString()}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Descripción */}
                            {selectedApplication.description && (
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                        <FileText className="w-5 h-5 text-blue-600" />
                                        Descripción
                                    </h3>
                                    <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{selectedApplication.description}</p>
                                </div>
                            )}

                            {/* Razón de rechazo si existe */}
                            {selectedApplication.status === 'rejected' && selectedApplication.rejection_reason && (
                                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                    <h3 className="text-lg font-semibold text-red-900 mb-2">Razón del Rechazo</h3>
                                    <p className="text-red-700">{selectedApplication.rejection_reason}</p>
                                </div>
                            )}
                        </div>

                        {/* Acciones */}
                        {selectedApplication.status === 'pending' && (
                            <div className="p-6 border-t border-gray-200 flex gap-4">
                                <button
                                    onClick={() => {
                                        setShowRejectModal(true)
                                    }}
                                    disabled={processingId === selectedApplication.id}
                                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <XCircle className="w-5 h-5" />
                                    {processingId === selectedApplication.id ? 'Procesando...' : 'Rechazar'}
                                </button>
                                <button
                                    onClick={() => handleApprove(selectedApplication.id)}
                                    disabled={processingId === selectedApplication.id}
                                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <CheckCircle className="w-5 h-5" />
                                    {processingId === selectedApplication.id ? 'Procesando...' : 'Aprobar y Crear Ferretería'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Modal de rechazo */}
            {showRejectModal && selectedApplication && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">Rechazar Solicitud</h3>
                        <p className="text-gray-600 mb-4">
                            Por favor, proporciona una razón para el rechazo de <strong>{selectedApplication.business_name}</strong>
                        </p>
                        <textarea
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                            rows={4}
                            placeholder="Ej: No cumple con los requisitos mínimos de..."
                        />
                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => {
                                    setShowRejectModal(false)
                                    setRejectionReason('')
                                }}
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleReject}
                                disabled={!rejectionReason.trim() || processingId === selectedApplication.id}
                                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processingId === selectedApplication.id ? 'Procesando...' : 'Confirmar Rechazo'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
