-- Limpiar TODAS las políticas de vendor_applications y crear las correctas
-- Este script elimina todas las políticas duplicadas y crea solo las necesarias

-- 1. ELIMINAR TODAS LAS POLÍTICAS EXISTENTES
DROP POLICY IF EXISTS "Anyone can create application" ON vendor_applications;
DROP POLICY IF EXISTS "Permitir inserciones públicas" ON vendor_applications;
DROP POLICY IF EXISTS "Cualquiera puede crear solicitudes" ON vendor_applications;

DROP POLICY IF EXISTS "Solo super admin puede ver solicitudes" ON vendor_applications;
DROP POLICY IF EXISTS "Super admin can view all applications" ON vendor_applications;

DROP POLICY IF EXISTS "Solo super admin puede actualizar solicitudes" ON vendor_applications;
DROP POLICY IF EXISTS "Super admin can update applications" ON vendor_applications;

DROP POLICY IF EXISTS "Solo super admin puede eliminar solicitudes" ON vendor_applications;
DROP POLICY IF EXISTS "Super admin can delete applications" ON vendor_applications;

-- 2. CREAR POLÍTICAS CORRECTAS (SOLO UNA DE CADA TIPO)

-- INSERT: Permitir a CUALQUIERA (anon y authenticated) crear solicitudes
CREATE POLICY "public_insert_vendor_applications"
ON vendor_applications
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- SELECT: Solo super admin puede ver solicitudes
CREATE POLICY "super_admin_select_vendor_applications"
ON vendor_applications
FOR SELECT
TO authenticated
USING (
    auth.jwt() ->> 'email' = 'diarionoticias9@gmail.com'
);

-- UPDATE: Solo super admin puede actualizar solicitudes
CREATE POLICY "super_admin_update_vendor_applications"
ON vendor_applications
FOR UPDATE
TO authenticated
USING (
    auth.jwt() ->> 'email' = 'diarionoticias9@gmail.com'
)
WITH CHECK (
    auth.jwt() ->> 'email' = 'diarionoticias9@gmail.com'
);

-- DELETE: Solo super admin puede eliminar solicitudes
CREATE POLICY "super_admin_delete_vendor_applications"
ON vendor_applications
FOR DELETE
TO authenticated
USING (
    auth.jwt() ->> 'email' = 'diarionoticias9@gmail.com'
);

-- 3. Asegurar que RLS esté habilitado
ALTER TABLE vendor_applications ENABLE ROW LEVEL SECURITY;

-- 4. Verificar las políticas creadas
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
