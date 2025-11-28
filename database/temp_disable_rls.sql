-- SOLUCIÓN TEMPORAL: Desactivar RLS para probar
-- Ejecuta esto SOLO para confirmar que el problema es RLS

ALTER TABLE vendor_applications DISABLE ROW LEVEL SECURITY;

-- Después de probar que funciona, vuelve a habilitar RLS con:
-- ALTER TABLE vendor_applications ENABLE ROW LEVEL SECURITY;
