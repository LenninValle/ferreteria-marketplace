// src/hooks/useVendorApplications.ts
import { useState, useEffect } from 'react'
import { useAppContext } from '../contexts/AppContext'
import { VendorApplication } from '../types'

export default function useVendorApplications() {
    const { supabase, user } = useAppContext()
    const [applications, setApplications] = useState<VendorApplication[]>([])
    const [loading, setLoading] = useState(true)

    // Cargar solicitudes (solo para super admin)
    const loadApplications = async () => {
        try {
            setLoading(true)
            const { data, error } = await supabase
                .from('vendor_applications')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) throw error
            setApplications(data || [])
        } catch (error) {
            console.error('Error cargando solicitudes:', error)
            setApplications([])
        } finally {
            setLoading(false)
        }
    }

    // Crear solicitud (público - no requiere autenticación)
    const createApplication = async (formData: Partial<VendorApplication>) => {
        try {
            const { data, error } = await supabase
                .from('vendor_applications')
                .insert({
                    business_name: formData.business_name,
                    ruc: formData.ruc,
                    legal_representative: formData.legal_representative,
                    email: formData.email,
                    phone: formData.phone,
                    address: formData.address,
                    district: formData.district,
                    city: formData.city || 'Lima',
                    years_in_business: formData.years_in_business,
                    number_of_employees: formData.number_of_employees,
                    estimated_monthly_sales: formData.estimated_monthly_sales,
                    description: formData.description,
                    status: 'pending'
                })
                .select()
                .single()

            if (error) {
                console.error('Error creando solicitud:', error)
                return { success: false, error: error.message }
            }

            return { success: true, data }
        } catch (error: any) {
            console.error('Error:', error)
            return { success: false, error: error.message }
        }
    }

    // Aprobar solicitud y crear ferretería + usuario
    const approveApplication = async (applicationId: string) => {
        try {
            // 1. Obtener datos de la solicitud
            const { data: application, error: fetchError } = await supabase
                .from('vendor_applications')
                .select('*')
                .eq('id', applicationId)
                .single()

            if (fetchError || !application) {
                return { success: false, error: 'Solicitud no encontrada' }
            }

            // 2. Crear la ferretería en la tabla branches
            const { data: newBranch, error: branchError } = await supabase
                .from('branches')
                .insert({
                    name: application.business_name,
                    address: application.address,
                    district: application.district,
                    phone: application.phone,
                    email: application.email,
                    latitude: application.latitude || -12.0464,
                    longitude: application.longitude || -77.0428,
                    is_active: true,
                    has_delivery: false,
                    delivery_cost: 0
                })
                .select()
                .single()

            if (branchError || !newBranch) {
                console.error('Error creando ferretería:', branchError)
                return { success: false, error: 'Error al crear la ferretería' }
            }

            // 3. Crear usuario con Supabase Auth
            // Nota: Esto requiere que el super admin tenga permisos de service_role
            // Por ahora, el usuario deberá registrarse manualmente con el email de la solicitud
            // En una implementación completa, usarías supabase.auth.admin.createUser()

            // 4. Actualizar la solicitud como aprobada
            const { error: updateError } = await supabase
                .from('vendor_applications')
                .update({
                    status: 'approved',
                    reviewed_at: new Date().toISOString(),
                    reviewed_by: user?.id,
                    branch_id: newBranch.id
                })
                .eq('id', applicationId)

            if (updateError) {
                console.error('Error actualizando solicitud:', updateError)
                return { success: false, error: 'Error al actualizar solicitud' }
            }

            await loadApplications()
            return {
                success: true,
                data: {
                    branch: newBranch,
                    message: 'Solicitud aprobada. La ferretería ha sido creada exitosamente.'
                }
            }
        } catch (error: any) {
            console.error('Error aprobando solicitud:', error)
            return { success: false, error: error.message }
        }
    }

    // Rechazar solicitud
    const rejectApplication = async (applicationId: string, reason: string) => {
        try {
            const { error } = await supabase
                .from('vendor_applications')
                .update({
                    status: 'rejected',
                    rejection_reason: reason,
                    reviewed_at: new Date().toISOString(),
                    reviewed_by: user?.id
                })
                .eq('id', applicationId)

            if (error) {
                console.error('Error rechazando solicitud:', error)
                return { success: false, error: error.message }
            }

            await loadApplications()
            return { success: true }
        } catch (error: any) {
            console.error('Error:', error)
            return { success: false, error: error.message }
        }
    }

    // Eliminar solicitud (solo para super admin)
    const deleteApplication = async (applicationId: string) => {
        try {
            const { error } = await supabase
                .from('vendor_applications')
                .delete()
                .eq('id', applicationId)

            if (error) {
                console.error('Error eliminando solicitud:', error)
                return { success: false, error: error.message }
            }

            await loadApplications()
            return { success: true }
        } catch (error: any) {
            console.error('Error:', error)
            return { success: false, error: error.message }
        }
    }

    // Cargar solicitudes al montar el componente (solo si es super admin)
    useEffect(() => {
        if (user?.email === 'diarionoticias9@gmail.com') {
            loadApplications()
        } else {
            setLoading(false)
        }
    }, [user])

    return {
        applications,
        loading,
        createApplication,
        approveApplication,
        rejectApplication,
        deleteApplication,
        refreshApplications: loadApplications
    }
}
