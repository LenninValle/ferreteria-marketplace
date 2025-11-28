-- Solución definitiva para RLS en vendor_applications
-- Este script crea políticas que SÍ funcionan con usuarios anónimos

-- 1. Habilitar RLS
ALTER TABLE vendor_applications ENABLE ROW LEVEL SECURITY;

-- 2. Eliminar todas las políticas existentes
DROP POLICY IF EXISTS "Anyone can create application" ON vendor_applications;
DROP POLICY IF EXISTS "Permitir inserciones públicas" ON vendor_applications;
DROP POLICY IF EXISTS "public_insert_vendor_applications" ON vendor_applications;
DROP POLICY IF EXISTS "allow_all_inserts" ON vendor_applications;
DROP POLICY IF EXISTS "Solo super admin puede ver solicitudes" ON vendor_applications;
DROP POLICY IF EXISTS "Super admin can view all applications" ON vendor_applications;
DROP POLICY IF EXISTS "super_admin_select_vendor_applications" ON vendor_applications;
DROP POLICY IF EXISTS "Solo super admin puede actualizar solicitudes" ON vendor_applications;
DROP POLICY IF EXISTS "Super admin can update applications" ON vendor_applications;
DROP POLICY IF EXISTS "super_admin_update_vendor_applications" ON vendor_applications;
DROP POLICY IF EXISTS "Solo super admin puede eliminar solicitudes" ON vendor_applications;
DROP POLICY IF EXISTS "Super admin can delete applications" ON vendor_applications;
DROP POLICY IF EXISTS "super_admin_delete_vendor_applications" ON vendor_applications;

-- 3. Crear política INSERT que funcione con anon
-- La clave es NO especificar TO, lo que permite a todos los roles
CREATE POLICY "enable_insert_for_all"
ON vendor_applications
FOR INSERT
WITH CHECK (true);

-- 4. Crear política SELECT solo para super admin
CREATE POLICY "enable_select_for_super_admin"
ON vendor_applications
FOR SELECT
USING (
    auth.jwt() ->> 'email' = 'diarionoticias9@gmail.com'
);

-- 5. Crear política UPDATE solo para super admin  
CREATE POLICY "enable_update_for_super_admin"
ON vendor_applications
FOR UPDATE
USING (
    auth.jwt() ->> 'email' = 'diarionoticias9@gmail.com'
)
WITH CHECK (
    auth.jwt() ->> 'email' = 'diarionoticias9@gmail.com'
);

-- 6. Crear política DELETE solo para super admin
CREATE POLICY "enable_delete_for_super_admin"
ON vendor_applications
FOR DELETE
USING (
    auth.jwt() ->> 'email' = 'diarionoticias9@gmail.com'
);

-- 7. Verificar las políticas creadas
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd
FROM pg_policies 
WHERE tablename = 'vendor_applications'
ORDER BY cmd, policyname;
