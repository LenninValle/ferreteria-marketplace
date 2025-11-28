-- Otorgar permisos explícitos a nivel de PostgreSQL
-- Esto es necesario ADEMÁS de las políticas RLS

-- 1. Otorgar permisos al rol anon (usuario público)
GRANT USAGE ON SCHEMA public TO anon;
GRANT INSERT ON TABLE vendor_applications TO anon;
GRANT SELECT ON TABLE vendor_applications TO anon;

-- 2. Otorgar permisos al rol authenticated (usuarios logueados)
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON TABLE vendor_applications TO authenticated;

-- 3. Permitir que anon use la secuencia de UUID
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO anon;

-- 4. Verificar los permisos otorgados
SELECT 
    grantee, 
    privilege_type 
FROM information_schema.role_table_grants 
WHERE table_name = 'vendor_applications';

-- 5. Ahora sí, asegurar que RLS esté habilitado
ALTER TABLE vendor_applications ENABLE ROW LEVEL SECURITY;

-- 6. Verificar el estado de RLS
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables 
WHERE tablename = 'vendor_applications';
