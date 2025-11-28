-- Script de diagnóstico y corrección para vendor_applications
-- Este script desactiva temporalmente RLS para probar

-- OPCIÓN 1: Desactivar RLS temporalmente (SOLO PARA PRUEBAS)
-- Descomenta esta línea si quieres probar sin RLS
-- ALTER TABLE vendor_applications DISABLE ROW LEVEL SECURITY;

-- OPCIÓN 2: Crear una política super permisiva
DROP POLICY IF EXISTS "public_insert_vendor_applications" ON vendor_applications;

CREATE POLICY "allow_all_inserts"
ON vendor_applications
FOR INSERT
WITH CHECK (true);

-- Verificar que la tabla tenga RLS habilitado
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'vendor_applications';

-- Ver todas las políticas actuales
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'vendor_applications'
ORDER BY cmd, policyname;
