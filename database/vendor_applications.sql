-- ============================================
-- Tabla: vendor_applications
-- Descripción: Almacena solicitudes de ferreterías que quieren unirse al marketplace
-- ============================================

CREATE TABLE IF NOT EXISTS vendor_applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Datos del Negocio
  business_name TEXT NOT NULL,
  ruc TEXT NOT NULL UNIQUE,
  legal_representative TEXT NOT NULL,
  
  -- Contacto
  email TEXT NOT NULL,
  phone TEXT,
  address TEXT NOT NULL,
  district TEXT,
  city TEXT DEFAULT 'Lima',
  
  -- Información Adicional
  years_in_business INTEGER,
  number_of_employees INTEGER,
  estimated_monthly_sales DECIMAL(10,2),
  description TEXT,
  
  -- Coordenadas (opcional, se puede agregar después)
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  
  -- Estado de la Solicitud
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  
  -- Auditoría
  created_at TIMESTAMP DEFAULT NOW(),
  reviewed_at TIMESTAMP,
  reviewed_by UUID REFERENCES auth.users(id),
  
  -- Relación con branch creado (si fue aprobado)
  branch_id UUID REFERENCES branches(id)
);

-- ============================================
-- Índices para optimización
-- ============================================

CREATE INDEX IF NOT EXISTS idx_vendor_applications_status ON vendor_applications(status);
CREATE INDEX IF NOT EXISTS idx_vendor_applications_email ON vendor_applications(email);
CREATE INDEX IF NOT EXISTS idx_vendor_applications_ruc ON vendor_applications(ruc);
CREATE INDEX IF NOT EXISTS idx_vendor_applications_created_at ON vendor_applications(created_at DESC);

-- ============================================
-- Row Level Security (RLS)
-- ============================================

ALTER TABLE vendor_applications ENABLE ROW LEVEL SECURITY;

-- Policy 1: Solo super admin puede ver todas las solicitudes
DROP POLICY IF EXISTS "Super admin can view all applications" ON vendor_applications;
CREATE POLICY "Super admin can view all applications"
  ON vendor_applications FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.email = 'diarionoticias9@gmail.com'
    )
  );

-- Policy 2: Cualquiera puede crear una solicitud (público)
DROP POLICY IF EXISTS "Anyone can create application" ON vendor_applications;
CREATE POLICY "Anyone can create application"
  ON vendor_applications FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Policy 3: Solo super admin puede actualizar solicitudes
DROP POLICY IF EXISTS "Super admin can update applications" ON vendor_applications;
CREATE POLICY "Super admin can update applications"
  ON vendor_applications FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.email = 'diarionoticias9@gmail.com'
    )
  );

-- Policy 4: Solo super admin puede eliminar solicitudes
DROP POLICY IF EXISTS "Super admin can delete applications" ON vendor_applications;
CREATE POLICY "Super admin can delete applications"
  ON vendor_applications FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.email = 'diarionoticias9@gmail.com'
    )
  );

-- ============================================
-- Comentarios para documentación
-- ============================================

COMMENT ON TABLE vendor_applications IS 'Solicitudes de ferreterías para unirse al marketplace';
COMMENT ON COLUMN vendor_applications.status IS 'Estado: pending (pendiente), approved (aprobado), rejected (rechazado)';
COMMENT ON COLUMN vendor_applications.ruc IS 'Registro Único de Contribuyentes (Perú)';
COMMENT ON COLUMN vendor_applications.branch_id IS 'ID de la ferretería creada si la solicitud fue aprobada';
