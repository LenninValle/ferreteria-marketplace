# 🏪 Marketplace de Ferreterías

Plataforma marketplace que conecta múltiples ferreterías independientes con clientes, permitiendo comparar precios, gestionar inventarios y realizar compras en un solo lugar. Desarrollado con React, TypeScript y Supabase.

## 📋 Descripción

Marketplace multi-vendor moderno que permite a ferreterías independientes gestionar sus productos, inventario y órdenes, mientras los clientes pueden navegar, comparar precios y comprar desde múltiples tiendas en una sola plataforma.

## 💼 Modelo de Negocio

### Marketplace Multi-Vendor

Esta plataforma funciona como un **marketplace** que conecta múltiples ferreterías independientes con clientes:

#### 🏪 Para Ferreterías (Vendors)
- Registro y gestión de su propia tienda
- Control total de su inventario y precios
- Procesamiento de sus órdenes
- Panel de administración independiente
- Gestión de empleados con diferentes roles

#### 👤 Para Clientes
- Acceso a múltiples ferreterías en un solo lugar
- Comparación de precios entre tiendas
- Compra unificada
- Múltiples opciones de entrega
- Reseñas y calificaciones

## ✨ Características Principales

### 🏪 Gestión de Productos
- ✅ CRUD completo de productos con imágenes
- ✅ Sistema de SKU único para identificación
- ✅ Categorías y subcategorías organizadas
- ✅ Búsqueda avanzada y filtros
- ✅ Paginación optimizada
- ✅ Importación/Exportación Excel
- ✅ Vista rápida de productos (Quick View)

### 📦 Gestión de Inventario
- ✅ Control de stock por sucursal
- ✅ Precios diferenciados por ubicación
- ✅ Visualización de stock global
- ✅ Rangos de precios automáticos
- ✅ Alertas de stock bajo
- ✅ Actualización automática de inventario

### 🏪 Multi-Vendor (Ferreterías Independientes)
- ✅ Gestión de múltiples ferreterías independientes
- ✅ Códigos QR únicos por ferretería
- ✅ Selección de ferretería para compras
- ✅ Mapa de ubicaciones de todas las ferreterías
- ✅ Stock independiente por ferretería
- ✅ Cada ferretería gestiona sus propios precios

### 🛒 Carrito y Checkout
- ✅ Carrito persistente (localStorage + BD)
- ✅ Wizard de checkout en 3 pasos
- ✅ Validación de stock en tiempo real
- ✅ Múltiples métodos de pago
- ✅ Comprobante descargable
- ✅ Compartir carrito vía link

### 📊 Panel de Administración
- ✅ Dashboard con estadísticas
- ✅ Gestión de órdenes pendientes
- ✅ Gestión de usuarios y roles
- ✅ Gestión de categorías/subcategorías
- ✅ Control de stock por sucursal
- ✅ Reportes y exportación de datos

### 👤 Sistema de Usuarios y Roles
- ✅ Autenticación con Supabase Auth
- ✅ 4 niveles de roles: Customer, Employee, Manager, Administrator
- ✅ Sistema de permisos por ferretería
- ✅ Perfil de usuario
- ✅ Historial de órdenes
- ✅ Lista de favoritos (Wishlist)
- ✅ Productos vistos recientemente

### 🎨 Interfaz de Usuario
- ✅ Diseño moderno y responsive
- ✅ Navegación intuitiva con mega-menú
- ✅ Búsqueda predictiva
- ✅ Notificaciones toast
- ✅ Skeletons de carga
- ✅ Modo móvil optimizado

## 🚀 Tecnologías Utilizadas

### Frontend
- **React 18** - Biblioteca de UI
- **TypeScript** - Tipado estático
- **Vite** - Build tool y dev server
- **React Router** - Enrutamiento
- **Lucide React** - Iconos
- **SheetJS (xlsx)** - Importación/Exportación Excel

### Backend
- **Supabase** - Backend as a Service
  - PostgreSQL Database
  - Authentication
  - Storage (imágenes)
  - Row Level Security (RLS)

### Estilos
- **Tailwind CSS** - Framework de utilidades CSS
- **CSS Modules** - Estilos modulares

## 📦 Instalación

### Prerrequisitos
- Node.js 18+ 
- npm o yarn
- Cuenta de Supabase

### Pasos de Instalación

1. **Clonar el repositorio**
```bash
git clone <repository-url>
cd ferreteria17
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**

Crear archivo `.env` en la raíz del proyecto:

```env
VITE_SUPABASE_URL=tu_supabase_url
VITE_SUPABASE_ANON_KEY=tu_supabase_anon_key
```

4. **Configurar base de datos**

Ejecutar los scripts SQL en Supabase para crear las tablas necesarias:
- `products` - Productos
- `categories` - Categorías
- `subcategories` - Subcategorías
- `branches` - Sucursales
- `stock` - Inventario por sucursal
- `orders` - Órdenes de compra
- `order_items` - Detalles de órdenes
- `cart` - Carrito de compras
- `users` - Usuarios extendidos

5. **Iniciar servidor de desarrollo**
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## 🗂️ Estructura del Proyecto

```
ferreteria17/
├── src/
│   ├── components/          # Componentes reutilizables
│   │   ├── Header.tsx
│   │   ├── ProductCard.tsx
│   │   ├── ProductManagement.tsx
│   │   ├── StockManagementPanel.tsx
│   │   └── ...
│   ├── contexts/           # Contextos de React
│   │   ├── AppContext.tsx
│   │   └── ToastContext.tsx
│   ├── hooks/              # Custom hooks
│   │   ├── useProducts.ts
│   │   ├── useCheckout.ts
│   │   └── ...
│   ├── pages/              # Páginas principales
│   │   ├── Home.tsx
│   │   ├── Products.tsx
│   │   ├── ProductDetail.tsx
│   │   ├── CartPage.tsx
│   │   ├── CheckoutWizard.tsx
│   │   └── admin/
│   ├── lib/                # Utilidades y configuración
│   │   ├── supabaseClient.ts
│   │   └── supabase-storage.ts
│   ├── types/              # Definiciones de TypeScript
│   ├── App.tsx             # Componente principal
│   └── main.tsx            # Punto de entrada
├── public/                 # Archivos estáticos
├── .env                    # Variables de entorno (no incluido)
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🎯 Uso

### Para Clientes

1. **Navegar productos**
   - Explorar catálogo por categorías
   - Usar búsqueda y filtros
   - Ver detalles de productos

2. **Realizar compra**
   - Seleccionar sucursal
   - Agregar productos al carrito
   - Proceder al checkout
   - Completar datos de envío
   - Confirmar pedido

3. **Gestionar cuenta**
   - Ver historial de órdenes
   - Administrar favoritos
   - Actualizar perfil

### Para Administradores

1. **Gestión de Productos**
   - Crear/editar/eliminar productos
   - Asignar categorías y SKU
   - Subir imágenes
   - Importar/exportar Excel

2. **Gestión de Stock**
   - Actualizar inventario por sucursal
   - Definir precios por ubicación
   - Ver alertas de stock bajo

3. **Gestión de Órdenes**
   - Ver órdenes pendientes
   - Actualizar estados
   - Generar reportes

4. **Administración**
   - Gestionar usuarios
   - Configurar sucursales
   - Administrar categorías

## 🔐 Sistema de Roles y Permisos

### Jerarquía de Roles

El sistema implementa **4 niveles de roles por ferretería**, permitiendo que cada ferretería independiente gestione su propio equipo:

#### 🏢 Marketplace (Plataforma)

- **Super Admin**: Control total del marketplace
  - Gestión de todas las ferreterías
  - Aprobación de nuevos vendors
  - Acceso a reportes globales
  - Configuración de la plataforma

#### 🏪 Ferreterías (Vendors)

Cada ferretería puede tener múltiples usuarios con diferentes roles:

- **Administrator** (Nivel 3): Dueño de la ferretería
  - Gestión completa de su ferretería
  - Agregar/remover empleados
  - Configurar precios y productos
  - Ver reportes de ventas
  - Gestionar configuración de la tienda

- **Manager** (Nivel 2): Gerente de ferretería
  - Gestionar inventario y stock
  - Procesar órdenes
  - Gestionar productos
  - Ver reportes
  - No puede modificar configuración de la ferretería

- **Employee** (Nivel 1): Empleado
  - Actualizar stock
  - Ver órdenes
  - Asistir en gestión de inventario
  - Permisos limitados

#### 👤 Clientes

- **Customer** (Nivel 0): Usuario final
  - Navegar catálogo de todas las ferreterías
  - Comparar precios entre tiendas
  - Realizar compras
  - Dejar reseñas
  - Gestionar su perfil

### Tabla de Permisos

| Permiso | Customer | Employee | Manager | Administrator | Super Admin |
|---------|----------|----------|---------|---------------|-------------|
| Ver productos | ✅ | ✅ | ✅ | ✅ | ✅ |
| Comprar | ✅ | ✅ | ✅ | ✅ | ✅ |
| Actualizar stock | ❌ | ✅ | ✅ | ✅ | ✅ |
| Gestionar órdenes | ❌ | ✅ | ✅ | ✅ | ✅ |
| Gestionar productos | ❌ | ❌ | ✅ | ✅ | ✅ |
| Gestionar empleados | ❌ | ❌ | ❌ | ✅ | ✅ |
| Configurar ferretería | ❌ | ❌ | ❌ | ✅ | ✅ |
| Gestionar todas las ferreterías | ❌ | ❌ | ❌ | ❌ | ✅ |

### Arquitectura Multi-Vendor

**Tabla `user_branch_roles`**:
- Relaciona usuarios con ferreterías
- Un usuario puede tener roles en **múltiples ferreterías**
- Estructura: `user_id`, `branch_id`, `role`
- Ejemplo: Un usuario puede ser `manager` en Ferretería A y `employee` en Ferretería B

**Ventajas**:
- Cada ferretería gestiona su propio equipo
- Flexibilidad para trabajar en múltiples tiendas
- Permisos granulares por ferretería

---

## 🏗️ Arquitectura del Marketplace

### Base de Datos

#### Tabla `branches` (Ferreterías)
- Almacena información de cada ferretería independiente
- Cada ferretería tiene su propio inventario
- Configuración independiente de horarios, ubicación, contacto
- Campos: `name`, `address`, `latitude`, `longitude`, `phone`, `opening_hours`, etc.

#### Tabla `user_branch_roles`
- Relaciona usuarios con ferreterías y sus roles
- Permite gestión de permisos por ferretería
- Un usuario puede tener diferentes roles en diferentes ferreterías

#### Tabla `stock`
- Inventario por ferretería
- Cada ferretería gestiona su propio stock
- Precios pueden variar entre ferreterías
- Estructura: `product_id`, `branch_id`, `qty`, `price`

#### Tabla `orders`
- Órdenes de compra por ferretería
- Cada ferretería ve solo sus órdenes
- Estados: pendiente, procesando, completado, cancelado

---

## 📱 Responsive Design

La aplicación está optimizada para:
- 📱 Móviles (320px+)
- 📱 Tablets (768px+)
- 💻 Desktop (1024px+)
- 🖥️ Large Desktop (1440px+)

## 🛡️ Seguridad

- ✅ Autenticación con Supabase Auth
- ✅ Row Level Security (RLS) en base de datos
- ✅ Validación de datos en cliente y servidor
- ✅ Rutas protegidas por rol
- ✅ Sanitización de inputs
- ✅ HTTPS en producción

## 🚀 Deployment

### Build de Producción

```bash
npm run build
```

Los archivos optimizados se generarán en la carpeta `dist/`

### Plataformas Recomendadas
- **Vercel** - Deployment automático desde Git
- **Netlify** - CI/CD integrado
- **Firebase Hosting** - Hosting rápido y seguro

### Variables de Entorno en Producción

Asegúrate de configurar las variables de entorno en tu plataforma de deployment:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## 🧪 Testing

```bash
# Ejecutar tests (si están configurados)
npm run test

# Linter
npm run lint
```

## 📈 Mejoras Futuras

- [ ] Integración con pasarelas de pago (Culqi, Mercado Pago)
- [ ] Notificaciones por email
- [ ] Sistema de cupones y descuentos
- [ ] Chat en vivo con soporte
- [ ] App móvil nativa
- [ ] Sistema de puntos/recompensas
- [ ] Análisis avanzado de ventas
- [ ] Integración con WhatsApp Business

## 🐛 Troubleshooting

### Error: "Module not found"
**Solución:** Ejecuta `npm install` para instalar todas las dependencias

### Error de conexión a Supabase
**Solución:** Verifica que las variables de entorno estén correctamente configuradas

### Imágenes no cargan
**Solución:** Verifica los permisos del bucket de Storage en Supabase

### Stock no se actualiza
**Solución:** Revisa las políticas RLS en la tabla `stock`

## 📄 Licencia

Este proyecto es privado y de uso exclusivo para la ferretería.

## 👥 Contribuidores

- Desarrollador Principal - Sistema completo

## 📞 Soporte

Para soporte técnico o consultas:
- Email: soporte@ferreteria.com
- Teléfono: +51 XXX XXX XXX

---

**Versión:** 1.0.0  
**Última actualización:** Noviembre 2025

¡Gracias por usar nuestro sistema de gestión! 🛠️
