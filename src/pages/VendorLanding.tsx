// src/pages/VendorLanding.tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Store, TrendingUp, Users, Shield, Zap, ArrowRight, Mail, MapPin, Building2, FileText } from 'lucide-react'
import useVendorApplications from '../hooks/useVendorApplications'
import { useToast } from '../contexts/ToastContext'

export default function VendorLanding() {
    const navigate = useNavigate()
    const { createApplication } = useVendorApplications()
    const { success, error: showError } = useToast()
    const [loading, setLoading] = useState(false)
    const [showForm, setShowForm] = useState(false)

    const [formData, setFormData] = useState({
        business_name: '',
        ruc: '',
        legal_representative: '',
        email: '',
        phone: '',
        address: '',
        district: '',
        years_in_business: 0,
        number_of_employees: 0,
        estimated_monthly_sales: 0,
        description: ''
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            const result = await createApplication(formData)

            if (result.success) {
                success('¡Solicitud enviada exitosamente! Te contactaremos pronto.')
                setFormData({
                    business_name: '',
                    ruc: '',
                    legal_representative: '',
                    email: '',
                    phone: '',
                    address: '',
                    district: '',
                    years_in_business: 0,
                    number_of_employees: 0,
                    estimated_monthly_sales: 0,
                    description: ''
                })
                setShowForm(false)
                window.scrollTo({ top: 0, behavior: 'smooth' })
            } else {
                showError(result.error || 'Error al enviar la solicitud')
            }
        } catch (error) {
            showError('Error al enviar la solicitud')
        } finally {
            setLoading(false)
        }
    }

    const benefits = [
        {
            icon: <Users className="w-8 h-8" />,
            title: 'Acceso a Miles de Clientes',
            description: 'Llega a una audiencia más amplia sin invertir en marketing digital.'
        },
        {
            icon: <TrendingUp className="w-8 h-8" />,
            title: 'Aumenta tus Ventas',
            description: 'Incrementa tus ingresos con pedidos online y delivery.'
        },
        {
            icon: <Store className="w-8 h-8" />,
            title: 'Gestión Completa',
            description: 'Panel de administración para controlar inventario, precios y órdenes.'
        },
        {
            icon: <Shield className="w-8 h-8" />,
            title: 'Plataforma Segura',
            description: 'Transacciones seguras y protección de datos garantizada.'
        },
        {
            icon: <Zap className="w-8 h-8" />,
            title: 'Fácil de Usar',
            description: 'Interfaz intuitiva, sin necesidad de conocimientos técnicos.'
        },
        {
            icon: <Building2 className="w-8 h-8" />,
            title: 'Tu Marca, Tu Negocio',
            description: 'Mantén tu identidad y autonomía en precios y productos.'
        }
    ]

    const process = [
        { step: '1', title: 'Completa el Formulario', description: 'Envía tu solicitud con los datos de tu ferretería' },
        { step: '2', title: 'Revisión', description: 'Nuestro equipo revisará tu solicitud en 24-48 horas' },
        { step: '3', title: 'Aprobación', description: 'Recibirás un email con tus credenciales de acceso' },
        { step: '4', title: 'Configura tu Tienda', description: 'Agrega productos, precios y empieza a vender' }
    ]

    const requirements = [
        'RUC activo y vigente',
        'Licencia de funcionamiento',
        'Dirección física verificable',
        'Mínimo 1 año de operación',
        'Catálogo de productos de ferretería'
    ]

    return (
        <div className="min-h-screen bg-white">
            {/* Hero Section */}
            <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full -mr-48 -mt-48 animate-pulse"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full -ml-32 -mb-32 animate-pulse" style={{ animationDelay: '1s' }}></div>
                </div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div className="space-y-8">
                            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-sm">
                                <Store className="w-4 h-4" />
                                <span>Únete al Marketplace Líder</span>
                            </div>

                            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight">
                                Lleva tu Ferretería al
                                <span className="block text-yellow-300">Siguiente Nivel</span>
                            </h1>

                            <p className="text-xl text-blue-100">
                                Únete a nuestro marketplace y accede a miles de clientes que buscan productos de ferretería todos los días.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4">
                                <button
                                    onClick={() => setShowForm(true)}
                                    className="group flex items-center justify-center gap-2 bg-yellow-400 hover:bg-yellow-300 text-gray-900 font-bold px-8 py-4 rounded-lg transition-all transform hover:scale-105 shadow-xl"
                                >
                                    Solicitar Unirme
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </button>
                                <button
                                    onClick={() => navigate('/')}
                                    className="flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white font-semibold px-8 py-4 rounded-lg border-2 border-white/30 transition-all"
                                >
                                    Ver Marketplace
                                </button>
                            </div>

                            <div className="flex items-center gap-8 pt-4">
                                <div>
                                    <div className="text-3xl font-bold">50+</div>
                                    <div className="text-blue-200 text-sm">Ferreterías</div>
                                </div>
                                <div className="w-px h-12 bg-white/20"></div>
                                <div>
                                    <div className="text-3xl font-bold">10K+</div>
                                    <div className="text-blue-200 text-sm">Clientes</div>
                                </div>
                                <div className="w-px h-12 bg-white/20"></div>
                                <div>
                                    <div className="text-3xl font-bold">98%</div>
                                    <div className="text-blue-200 text-sm">Satisfacción</div>
                                </div>
                            </div>
                        </div>

                        <div className="hidden lg:block">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-2xl transform rotate-3 opacity-20"></div>
                                <div className="relative bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
                                    <div className="space-y-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-yellow-400 rounded-lg flex items-center justify-center">
                                                <Store className="w-6 h-6 text-gray-900" />
                                            </div>
                                            <div>
                                                <div className="font-semibold">Panel de Control</div>
                                                <div className="text-sm text-blue-200">Gestiona todo desde un solo lugar</div>
                                            </div>
                                        </div>
                                        <div className="h-px bg-white/10"></div>
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-green-400 rounded-lg flex items-center justify-center">
                                                <TrendingUp className="w-6 h-6 text-gray-900" />
                                            </div>
                                            <div>
                                                <div className="font-semibold">Reportes en Tiempo Real</div>
                                                <div className="text-sm text-blue-200">Analiza tus ventas y stock</div>
                                            </div>
                                        </div>
                                        <div className="h-px bg-white/10"></div>
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-blue-400 rounded-lg flex items-center justify-center">
                                                <Users className="w-6 h-6 text-gray-900" />
                                            </div>
                                            <div>
                                                <div className="font-semibold">Gestión de Equipo</div>
                                                <div className="text-sm text-blue-200">Asigna roles a tus empleados</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Benefits Section */}
            <section className="py-20 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
                            ¿Por qué Unirse a Nuestro Marketplace?
                        </h2>
                        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                            Ofrecemos todas las herramientas que necesitas para hacer crecer tu negocio
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {benefits.map((benefit, index) => (
                            <div
                                key={index}
                                className="bg-white p-8 rounded-xl shadow-md hover:shadow-xl transition-shadow border border-gray-100"
                            >
                                <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-6">
                                    {benefit.icon}
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3">{benefit.title}</h3>
                                <p className="text-gray-600">{benefit.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Process Section */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
                            Proceso de Registro
                        </h2>
                        <p className="text-xl text-gray-600">
                            En 4 simples pasos estarás vendiendo en nuestro marketplace
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {process.map((item, index) => (
                            <div key={index} className="relative">
                                <div className="text-center">
                                    <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4 shadow-lg">
                                        {item.step}
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-2">{item.title}</h3>
                                    <p className="text-gray-600 text-sm">{item.description}</p>
                                </div>
                                {index < process.length - 1 && (
                                    <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-blue-600 to-transparent -ml-8"></div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Requirements Section */}
            <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
                            Requisitos
                        </h2>
                        <p className="text-xl text-gray-600">
                            Asegúrate de cumplir con estos requisitos antes de aplicar
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-xl p-8 lg:p-12">
                        <div className="space-y-4">
                            {requirements.map((req, index) => (
                                <div key={index} className="flex items-start gap-4">
                                    <div className="flex-shrink-0 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mt-1">
                                        <Check className="w-4 h-4 text-green-600" />
                                    </div>
                                    <span className="text-lg text-gray-700">{req}</span>
                                </div>
                            ))}
                        </div>

                        <div className="mt-8 pt-8 border-t border-gray-200">
                            <button
                                onClick={() => setShowForm(true)}
                                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 px-8 rounded-lg transition-all transform hover:scale-105 shadow-lg"
                            >
                                Solicitar Unirme Ahora
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Application Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4">
                        <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full my-8 relative">
                            <div className="p-6 sm:p-8">
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
                                        Solicitud de Registro
                                    </h2>
                                    <button
                                        onClick={() => setShowForm(false)}
                                        className="text-gray-400 hover:text-gray-600 transition-colors"
                                        disabled={loading}
                                    >
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    {/* Datos del Negocio */}
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                            <Building2 className="w-5 h-5 text-blue-600" />
                                            Datos del Negocio
                                        </h3>
                                        <div className="grid sm:grid-cols-2 gap-4">
                                            <div className="sm:col-span-2">
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Nombre de la Ferretería *
                                                </label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={formData.business_name}
                                                    onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                    placeholder="Ej: Ferretería San José"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    RUC *
                                                </label>
                                                <input
                                                    type="text"
                                                    required
                                                    pattern="[0-9]{11}"
                                                    value={formData.ruc}
                                                    onChange={(e) => setFormData({ ...formData, ruc: e.target.value })}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                    placeholder="20123456789"
                                                    maxLength={11}
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Representante Legal *
                                                </label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={formData.legal_representative}
                                                    onChange={(e) => setFormData({ ...formData, legal_representative: e.target.value })}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                    placeholder="Nombre completo"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Contacto */}
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                            <Mail className="w-5 h-5 text-blue-600" />
                                            Información de Contacto
                                        </h3>
                                        <div className="grid sm:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Email *
                                                </label>
                                                <input
                                                    type="email"
                                                    required
                                                    value={formData.email}
                                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                    placeholder="contacto@ferreteria.com"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Teléfono *
                                                </label>
                                                <input
                                                    type="tel"
                                                    required
                                                    value={formData.phone}
                                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                    placeholder="(01) 234-5678"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Ubicación */}
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                            <MapPin className="w-5 h-5 text-blue-600" />
                                            Ubicación
                                        </h3>
                                        <div className="grid sm:grid-cols-2 gap-4">
                                            <div className="sm:col-span-2">
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Dirección *
                                                </label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={formData.address}
                                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                    placeholder="Av. Principal 123"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Distrito *
                                                </label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={formData.district}
                                                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                    placeholder="San Isidro"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Información Adicional */}
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                            <FileText className="w-5 h-5 text-blue-600" />
                                            Información Adicional
                                        </h3>
                                        <div className="grid sm:grid-cols-3 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Años en el Negocio
                                                </label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    value={formData.years_in_business}
                                                    onChange={(e) => setFormData({ ...formData, years_in_business: parseInt(e.target.value) || 0 })}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    N° de Empleados
                                                </label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    value={formData.number_of_employees}
                                                    onChange={(e) => setFormData({ ...formData, number_of_employees: parseInt(e.target.value) || 0 })}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Ventas Mensuales (S/.)
                                                </label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    value={formData.estimated_monthly_sales}
                                                    onChange={(e) => setFormData({ ...formData, estimated_monthly_sales: parseFloat(e.target.value) || 0 })}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                />
                                            </div>

                                            <div className="sm:col-span-3">
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Descripción de tu Negocio
                                                </label>
                                                <textarea
                                                    rows={4}
                                                    value={formData.description}
                                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                                    placeholder="Cuéntanos sobre tu ferretería, productos que vendes, etc."
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Buttons */}
                                    <div className="flex gap-4 pt-4">
                                        <button
                                            type="button"
                                            onClick={() => setShowForm(false)}
                                            className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                                            disabled={loading}
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            type="submit"
                                            className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                                            disabled={loading}
                                        >
                                            {loading ? 'Enviando...' : 'Enviar Solicitud'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* CTA Section */}
            <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl sm:text-4xl font-bold mb-6">
                        ¿Listo para Hacer Crecer tu Negocio?
                    </h2>
                    <p className="text-xl text-blue-100 mb-8">
                        Únete a las ferreterías que ya están vendiendo más con nuestro marketplace
                    </p>
                    <button
                        onClick={() => setShowForm(true)}
                        className="inline-flex items-center gap-2 bg-yellow-400 hover:bg-yellow-300 text-gray-900 font-bold px-8 py-4 rounded-lg transition-all transform hover:scale-105 shadow-xl"
                    >
                        Solicitar Unirme Ahora
                        <ArrowRight className="w-5 h-5" />
                    </button>
                </div>
            </section>
        </div>
    )
}
