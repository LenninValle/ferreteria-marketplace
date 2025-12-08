// src/App.tsx - VERSIÓN FINAL LIMPIA
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useState, useEffect, ReactNode } from 'react'
import Home from './pages/Home'
import Branches from './pages/Branches'
import CartPage from './pages/CartPage'
import CheckoutWizard from './pages/CheckoutWizard'
import AdminDashboard from './pages/AdminDashboard'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import ProductManagement from './components/ProductManagement'
import MobileNav from './components/MobileNav'
import { useAppContext } from './contexts/AppContext'
import BranchManagement from './components/BranchManagement'
import CategoryManagement from './pages/admin/CategoryManagement'
import SubcategoryManagement from './pages/admin/SubcategoryManagement'
import { CartSyncBanner } from './components/CartSyncBanner'
import { NavigationProgress } from './components/NavigationProgress'
import BranchQRManagement from './pages/admin/BranchQRManagement'
import { useBranchQR } from './hooks/useBranchQR'
import { QRWelcomeBanner } from './components/QRWelcomeBanner'
import AccountDashboardSimple from './pages/AccountDashboardSimple'
import StockManagementPanel from './components/StockManagementPanel'
import { OrdersTab } from './components/OrdersTabComplete'
import UserManagement from './pages/admin/UserManagement'
import { CategoryNav } from './components/CategoryNav'
import { Header } from './components/Header'
import VendorLanding from './pages/VendorLanding'
import VendorApplications from './pages/admin/VendorApplications'
import ResetPassword from './pages/ResetPassword'

// Componente de ruta protegida
function ProtectedRoute({ children }: { children: ReactNode }) {
    const { user } = useAppContext()

    if (!user) return <Navigate to="/login" replace />
    return <>{children}</>
}

// Componente de ruta admin - CORREGIDO ✅
function ProtectedAdminRoute({ children }: { children: ReactNode }) {
    const { hasPermission, user, userRoles, selectedBranch } = useAppContext()
    const [checking, setChecking] = useState(true)

    // Esperar a que se carguen los roles y se auto-seleccione la sucursal
    useEffect(() => {
        if (!user) {
            setChecking(false)
            return
        }

        // Super admin tiene acceso inmediato
        if (user.email === 'diarionoticias9@gmail.com') {
            setChecking(false)
            return
        }

        // Esperar a que se carguen los roles
        if (userRoles.length === 0) {
            // Dar tiempo para que se carguen los roles (máximo 2 segundos)
            const timeout = setTimeout(() => {
                setChecking(false)
            }, 2000)
            return () => clearTimeout(timeout)
        }

        // Si ya hay roles, esperar un poco más para que se auto-seleccione la sucursal
        const timer = setTimeout(() => {
            setChecking(false)
        }, 300)

        return () => clearTimeout(timer)
    }, [user, userRoles, selectedBranch])

    if (checking) {
        return (
            <div className="flex items-center justify-center min-h-[200px]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                    <p className="text-sm text-gray-600">Verificando permisos...</p>
                </div>
            </div>
        )
    }

    if (!hasPermission('employee')) {
        return (
            <div className="max-w-4xl mx-auto p-4">
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    <p className="font-semibold mb-2">❌ No tienes permisos para acceder al panel</p>
                    <p className="text-sm">
                        {!selectedBranch && userRoles.length > 0
                            ? '⏳ Cargando sucursal...'
                            : 'Necesitas tener rol de empleado o superior en una sucursal para acceder a esta sección.'}
                    </p>
                </div>
            </div>
        )
    }

    return <>{children}</>
}

export default function App() {
    const location = useLocation()
    useBranchQR()

    const isAdminPage = location.pathname.startsWith('/admin')
    const isBranchesPage = location.pathname === '/sucursales'
    const isVendorLandingPage = location.pathname === '/unete-como-ferreteria'

    return (
        <>
            <NavigationProgress />
            <QRWelcomeBanner />

            {/* ✅ Header modular con buscador predictivo */}
            <Header />

            {/* Category Nav - Se muestra en páginas de navegación general */}
            {/* ❌ OCULTO en: login, admin, account, checkout, SUCURSALES y VENDOR LANDING */}
            {
                !isAdminPage &&
                !isBranchesPage &&
                !isVendorLandingPage &&
                location.pathname !== '/account' &&
                location.pathname !== '/checkout' &&
                location.pathname !== '/reset-password' && (
                    <div className="sticky top-[73px] z-40 bg-white shadow-sm">
                        <CategoryNav />
                    </div>
                )}

            <CartSyncBanner />

            <main className='bg-gray-50 pb-20 md:pb-0'>
                <div className='max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8'>
                    <Routes>
                        {/* Rutas Públicas */}
                        <Route path="/" element={<Home />} />
                        <Route path="/sucursales" element={<Branches />} />
                        <Route path="/unete-como-ferreteria" element={<VendorLanding />} />
                        <Route path="/reset-password" element={<ResetPassword />} />
                        <Route path="/carrito" element={<CartPage />} />
                        <Route path="/productos" element={<Products />} />
                        <Route path="/producto/:id" element={<ProductDetail />} />

                        {/* Rutas Protegidas de Usuario */}
                        <Route
                            path="/checkout"
                            element={
                                <ProtectedRoute>
                                    <CheckoutWizard />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/account"
                            element={
                                <ProtectedRoute>
                                    <AccountDashboardSimple />
                                </ProtectedRoute>
                            }
                        />

                        {/* Rutas de Admin */}
                        <Route
                            path="/admin"
                            element={
                                <ProtectedAdminRoute>
                                    <AdminDashboard />
                                </ProtectedAdminRoute>
                            }
                        />

                        <Route
                            path="/admin/productos"
                            element={
                                <ProtectedAdminRoute>
                                    <ProductManagement />
                                </ProtectedAdminRoute>
                            }
                        />

                        <Route
                            path="/admin/sucursales"
                            element={
                                <ProtectedAdminRoute>
                                    <BranchManagement />
                                </ProtectedAdminRoute>
                            }
                        />

                        <Route
                            path="/admin/categorias"
                            element={
                                <ProtectedAdminRoute>
                                    <CategoryManagement />
                                </ProtectedAdminRoute>
                            }
                        />

                        <Route
                            path="/admin/subcategories"
                            element={
                                <ProtectedAdminRoute>
                                    <SubcategoryManagement />
                                </ProtectedAdminRoute>
                            }
                        />

                        <Route
                            path="/admin/stock"
                            element={
                                <ProtectedAdminRoute>
                                    <StockManagementPanel />
                                </ProtectedAdminRoute>
                            }
                        />

                        <Route
                            path="/admin/pedidos"
                            element={
                                <ProtectedAdminRoute>
                                    <OrdersTab />
                                </ProtectedAdminRoute>
                            }
                        />

                        <Route
                            path="/admin/usuarios"
                            element={
                                <ProtectedAdminRoute>
                                    <UserManagement />
                                </ProtectedAdminRoute>
                            }
                        />

                        <Route
                            path="/admin/qr"
                            element={
                                <ProtectedAdminRoute>
                                    <BranchQRManagement />
                                </ProtectedAdminRoute>
                            }
                        />

                        <Route
                            path="/admin/solicitudes"
                            element={
                                <ProtectedAdminRoute>
                                    <VendorApplications />
                                </ProtectedAdminRoute>
                            }
                        />
                    </Routes>
                </div>
            </main>

            <footer className="hidden lg:block bg-gray-800 text-white p-4">
                <div className="max-w-7xl mx-auto text-center">
                    <p>🛠️ Ferretería - Todos los derechos reservados</p>
                </div>
            </footer>

            <MobileNav />
        </>
    )
}
