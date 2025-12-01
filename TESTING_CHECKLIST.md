# 📋 Lista de Verificación para Testing del Marketplace de Ferreterías

## 🎯 Objetivo
Esta lista cubre todos los procesos críticos del sistema para realizar un test completo del marketplace multi-vendor.

---

## 1️⃣ PROCESO DE REGISTRO Y ONBOARDING DE FERRETERÍAS

### 1.1 Solicitud de Registro (Público)
- [ ] **Acceder a la página de landing para vendors** (`/unete-como-ferreteria`)
- [ ] **Completar formulario de solicitud** con todos los datos:
  - Nombre del negocio
  - RUC
  - Representante legal
  - Email de contacto
  - Teléfono
  - Dirección completa
  - Distrito
  - Años en el negocio
  - Número de empleados
  - Ventas mensuales estimadas
  - Descripción del negocio
- [ ] **Enviar solicitud** y verificar mensaje de confirmación
- [ ] **Verificar que la solicitud se guardó** en la base de datos (tabla `vendor_applications`)

### 1.2 Revisión por Super Admin
- [ ] **Iniciar sesión como Super Admin** (diarionoticias9@gmail.com)
- [ ] **Acceder al panel de administración** (`/admin`)
- [ ] **Navegar a "Solicitudes"** desde el menú lateral
- [ ] **Ver lista de solicitudes** con filtros (Todas, Pendientes, Aprobadas, Rechazadas)
- [ ] **Ver detalles completos** de una solicitud
- [ ] **Aprobar solicitud** y verificar:
  - Creación automática de la ferretería en tabla `branches`
  - Cambio de estado a "approved"
  - Mensaje de confirmación
- [ ] **Rechazar solicitud** (opcional):
  - Proporcionar razón del rechazo
  - Verificar cambio de estado a "rejected"
  - Verificar que se guardó la razón del rechazo

### 1.3 Post-Aprobación
- [ ] **Verificar que la nueva ferretería aparece** en:
  - Lista de ferreterías (`/admin/sucursales`)
  - Página pública de ferreterías (`/sucursales`)
  - Selector de ferreterías en la tienda

---

## 2️⃣ GESTIÓN DE USUARIOS Y ROLES

### 2.1 Sistema de Roles por Ferretería
- [ ] **Crear usuario con rol Administrator** para la nueva ferretería
- [ ] **Crear usuario con rol Manager** para la ferretería
- [ ] **Crear usuario con rol Employee** para la ferretería
- [ ] **Verificar que cada rol tiene los permisos correctos**:
  - **Customer**: Solo comprar y ver productos
  - **Employee**: Actualizar stock, ver órdenes
  - **Manager**: Gestionar productos, categorías, stock, órdenes
  - **Administrator**: Todo lo anterior + gestionar empleados y configuración
  - **Super Admin**: Acceso total al marketplace

### 2.2 Gestión de Usuarios (Super Admin)
- [ ] **Acceder a "Usuarios"** desde el panel de administración
- [ ] **Ver lista de todos los usuarios** del marketplace
- [ ] **Asignar roles** a usuarios en diferentes ferreterías
- [ ] **Verificar que un usuario puede tener roles en múltiples ferreterías**
- [ ] **Eliminar roles** de usuarios

---

## 3️⃣ GESTIÓN DE FERRETERÍAS

### 3.1 Configuración de Ferretería
- [ ] **Editar información básica**:
  - Nombre
  - Dirección
  - Distrito
  - Teléfono
  - Email
  - Coordenadas (latitud/longitud)
- [ ] **Configurar horarios**:
  - Hora de apertura
  - Hora de cierre
  - Días laborables
- [ ] **Configurar delivery**:
  - Activar/desactivar servicio de delivery
  - Establecer costo de delivery
  - Definir radio de cobertura (km)
- [ ] **Subir imagen** de la ferretería
- [ ] **Activar/desactivar** ferretería

### 3.2 Códigos QR
- [ ] **Generar código QR** para la ferretería
- [ ] **Descargar código QR** en formato PNG
- [ ] **Escanear código QR** desde un móvil
- [ ] **Verificar que redirige** a la tienda con la ferretería pre-seleccionada
- [ ] **Ver banner de bienvenida** al escanear QR

---

## 4️⃣ GESTIÓN DE PRODUCTOS

### 4.1 Categorías y Subcategorías
- [ ] **Crear categorías** principales
- [ ] **Crear subcategorías** dentro de cada categoría
- [ ] **Editar categorías/subcategorías**
- [ ] **Eliminar categorías/subcategorías** (verificar restricciones)
- [ ] **Verificar que aparecen** en el menú de navegación

### 4.2 Productos
- [ ] **Crear producto nuevo**:
  - Nombre
  - Descripción
  - SKU único
  - Categoría y subcategoría
  - Precio base
  - Unidad de medida
  - Subir imágenes (múltiples)
- [ ] **Editar producto existente**
- [ ] **Eliminar producto**
- [ ] **Importar productos** desde Excel
- [ ] **Exportar productos** a Excel
- [ ] **Buscar productos** por nombre o SKU
- [ ] **Filtrar productos** por categoría

### 4.3 Gestión de Stock por Ferretería
- [ ] **Asignar stock** de un producto a una ferretería específica
- [ ] **Establecer precio** diferenciado por ferretería
- [ ] **Actualizar cantidades** de stock
- [ ] **Ver alertas** de stock bajo
- [ ] **Verificar que cada ferretería ve solo su stock**
- [ ] **Ver stock global** de un producto (todas las ferreterías)

---

## 5️⃣ EXPERIENCIA DEL CLIENTE

### 5.1 Navegación y Búsqueda
- [ ] **Navegar por categorías** desde el menú
- [ ] **Usar búsqueda predictiva** en el header
- [ ] **Filtrar productos** por:
  - Categoría
  - Subcategoría
  - Rango de precio
  - Disponibilidad
- [ ] **Ver productos destacados** en la página de inicio
- [ ] **Ver productos recientes** (si aplica)

### 5.2 Selección de Ferretería
- [ ] **Ver lista de ferreterías** disponibles (`/sucursales`)
- [ ] **Ver ferreterías en mapa** con ubicaciones
- [ ] **Seleccionar ferretería** para comprar
- [ ] **Verificar que solo se muestran productos** con stock en esa ferretería
- [ ] **Ver precios específicos** de la ferretería seleccionada
- [ ] **Cambiar de ferretería** y ver actualización de precios/stock

### 5.3 Detalle de Producto
- [ ] **Ver información completa** del producto
- [ ] **Ver galería de imágenes**
- [ ] **Ver precio** de la ferretería seleccionada
- [ ] **Ver stock disponible**
- [ ] **Ver rango de precios** entre todas las ferreterías
- [ ] **Agregar al carrito** con cantidad específica
- [ ] **Vista rápida (Quick View)** desde la lista de productos

---

## 6️⃣ CARRITO Y CHECKOUT

### 6.1 Carrito de Compras
- [ ] **Agregar productos** al carrito
- [ ] **Modificar cantidades** en el carrito
- [ ] **Eliminar productos** del carrito
- [ ] **Ver total** actualizado
- [ ] **Validación de stock** en tiempo real
- [ ] **Persistencia del carrito** (localStorage + BD si está logueado)
- [ ] **Compartir carrito** vía link
- [ ] **Cargar carrito compartido** desde link

### 6.2 Proceso de Checkout (Wizard de 3 pasos)
- [ ] **Paso 1: Información del Cliente**
  - Nombre completo
  - Email
  - Teléfono
  - DNI/RUC
- [ ] **Paso 2: Método de Entrega**
  - Seleccionar "Recoger en tienda" o "Delivery"
  - Si es delivery: ingresar dirección completa
  - Verificar que solo se muestra delivery si la ferretería lo ofrece
  - Ver costo de delivery
- [ ] **Paso 3: Método de Pago**
  - Seleccionar método (Efectivo, Tarjeta, Yape, etc.)
  - Ver resumen completo del pedido
  - Confirmar pedido
- [ ] **Verificar creación de orden** en la base de datos
- [ ] **Verificar actualización automática de stock**
- [ ] **Ver comprobante descargable** (PDF o similar)
- [ ] **Limpiar carrito** después de confirmar

---

## 7️⃣ GESTIÓN DE PEDIDOS

### 7.1 Panel de Pedidos (Ferretería)
- [ ] **Ver lista de pedidos** de la ferretería
- [ ] **Filtrar pedidos** por estado:
  - Pendientes
  - En proceso
  - Completados
  - Cancelados
- [ ] **Ver detalles completos** de un pedido:
  - Productos y cantidades
  - Cliente
  - Método de entrega
  - Método de pago
  - Total
- [ ] **Actualizar estado** de un pedido
- [ ] **Ver notificación** de pedidos pendientes (badge en menú)
- [ ] **Exportar pedidos** (si aplica)

### 7.2 Historial de Pedidos (Cliente)
- [ ] **Acceder a "Mis Pedidos"** desde el dashboard de cuenta
- [ ] **Ver historial completo** de pedidos
- [ ] **Ver detalles** de pedidos anteriores
- [ ] **Ver estado actual** de cada pedido
- [ ] **Descargar comprobante** de pedidos completados

---

## 8️⃣ CUENTA DE USUARIO

### 8.1 Autenticación
- [ ] **Registro de nuevo usuario**:
  - Email
  - Contraseña
  - Confirmación de contraseña
- [ ] **Inicio de sesión**
- [ ] **Cierre de sesión**
- [ ] **Recuperación de contraseña**:
  - Hacer clic en "¿Olvidaste tu contraseña?" en el modal de login
  - Ingresar email registrado
  - Recibir email con enlace de recuperación
  - Hacer clic en el enlace del email
  - Ingresar nueva contraseña
  - Confirmar nueva contraseña
  - Verificar que puede iniciar sesión con la nueva contraseña

### 8.2 Dashboard de Cuenta
- [ ] **Ver perfil** del usuario
- [ ] **Editar información** personal
- [ ] **Ver historial de pedidos**
- [ ] **Gestionar lista de favoritos** (Wishlist)
- [ ] **Ver productos vistos recientemente**
- [ ] **Acceder a panel de administración** (si tiene permisos)

---

## 9️⃣ PANEL DE ADMINISTRACIÓN

### 9.1 Dashboard Principal
- [ ] **Ver estadísticas** generales:
  - Total de pedidos
  - Total de productos
  - Ventas del mes
- [ ] **Ver pedidos recientes**
- [ ] **Accesos rápidos** a secciones principales
- [ ] **Navegación por menú lateral** según rol

### 9.2 Reportes y Estadísticas
- [ ] **Ver reportes de ventas** (si está implementado)
- [ ] **Exportar datos** para análisis
- [ ] **Ver productos más vendidos** (si aplica)
- [ ] **Ver clientes frecuentes** (si aplica)

---

## 🔟 FUNCIONALIDADES ESPECIALES

### 10.1 Modo Móvil
- [ ] **Navegación móvil** responsive
- [ ] **Menú inferior** en móvil con:
  - Inicio
  - Categorías
  - Carrito
  - Pedidos (si está logueado)
  - Cuenta
- [ ] **Búsqueda móvil** funcional
- [ ] **Checkout móvil** optimizado

### 10.2 Notificaciones y Feedback
- [ ] **Toasts de confirmación** en acciones exitosas
- [ ] **Toasts de error** en acciones fallidas
- [ ] **Loading states** en operaciones asíncronas
- [ ] **Skeletons** mientras carga contenido

### 10.3 SEO y Performance
- [ ] **Meta tags** correctos en cada página
- [ ] **Títulos descriptivos**
- [ ] **Carga rápida** de páginas
- [ ] **Imágenes optimizadas**

---

## 1️⃣1️⃣ SEGURIDAD Y PERMISOS

### 11.1 Row Level Security (RLS)
- [ ] **Verificar que cada ferretería solo ve sus datos**:
  - Productos con stock
  - Pedidos
  - Empleados
- [ ] **Verificar que clientes solo ven datos públicos**
- [ ] **Verificar que Super Admin ve todo**

### 11.2 Validaciones
- [ ] **Validación de stock** antes de agregar al carrito
- [ ] **Validación de stock** antes de confirmar pedido
- [ ] **Validación de permisos** en cada acción administrativa
- [ ] **Sanitización de inputs** en formularios
- [ ] **Protección contra SQL injection** (Supabase lo maneja)

---

## 1️⃣2️⃣ CASOS EXTREMOS Y ERRORES

### 12.1 Manejo de Errores
- [ ] **Producto sin stock**: No permitir agregar al carrito
- [ ] **Stock insuficiente**: Mostrar cantidad máxima disponible
- [ ] **Ferretería inactiva**: No mostrar en lista pública
- [ ] **Usuario sin permisos**: Redirigir o mostrar mensaje
- [ ] **Sesión expirada**: Redirigir a login
- [ ] **Error de red**: Mostrar mensaje apropiado

### 12.2 Casos de Uso Complejos
- [ ] **Usuario con roles en múltiples ferreterías**:
  - Verificar cambio de contexto
  - Verificar permisos según ferretería activa
- [ ] **Producto en múltiples ferreterías**:
  - Verificar precios diferentes
  - Verificar stock independiente
- [ ] **Pedido con productos de stock limitado**:
  - Verificar actualización correcta de stock
  - Verificar que no se puede vender más del disponible
- [ ] **Cambio de ferretería con carrito lleno**:
  - Verificar comportamiento del carrito
  - Verificar actualización de precios

---

## 📊 CHECKLIST DE DATOS DE PRUEBA

### Datos Necesarios para Testing Completo:
- [ ] **Al menos 3 ferreterías** registradas y aprobadas
- [ ] **5-10 categorías** con subcategorías
- [ ] **20-30 productos** con imágenes
- [ ] **Stock distribuido** entre las ferreterías
- [ ] **Usuarios de prueba** con diferentes roles:
  - 1 Super Admin
  - 2-3 Administrators (uno por ferretería)
  - 2-3 Managers
  - 2-3 Employees
  - 3-5 Customers
- [ ] **Pedidos de prueba** en diferentes estados
- [ ] **Solicitudes de ferreterías** pendientes, aprobadas y rechazadas

---

## 🎯 PRIORIDADES DE TESTING

### Alta Prioridad (Crítico)
1. ✅ Proceso de registro de ferreterías
2. ✅ Sistema de roles y permisos
3. ✅ Carrito y checkout
4. ✅ Gestión de stock
5. ✅ Creación y procesamiento de pedidos

### Media Prioridad (Importante)
6. ✅ Búsqueda y filtros
7. ✅ Gestión de productos
8. ✅ Dashboard de administración
9. ✅ Códigos QR
10. ✅ Compartir carrito

### Baja Prioridad (Nice to Have)
11. ✅ Wishlist
12. ✅ Productos vistos recientemente
13. ✅ Estadísticas avanzadas
14. ✅ Exportación de datos

---

## 📝 NOTAS IMPORTANTES

- **Usar datos reales pero no sensibles** para las pruebas
- **Documentar cualquier bug** encontrado con pasos para reproducir
- **Verificar en diferentes navegadores**: Chrome, Firefox, Safari, Edge
- **Probar en diferentes dispositivos**: Desktop, Tablet, Móvil
- **Verificar tiempos de carga** y optimizar si es necesario
- **Hacer backup de la base de datos** antes de testing extensivo

---

## ✅ CRITERIOS DE ÉXITO

El sistema está listo para producción cuando:
- [ ] Todos los procesos críticos funcionan sin errores
- [ ] Los permisos y roles se aplican correctamente
- [ ] No hay fugas de datos entre ferreterías
- [ ] El checkout completa pedidos correctamente
- [ ] El stock se actualiza automáticamente
- [ ] La experiencia móvil es fluida
- [ ] No hay errores de consola críticos
- [ ] Los tiempos de carga son aceptables (< 3 segundos)

---

**Última actualización**: Noviembre 2025
**Versión del Sistema**: 1.0.0
