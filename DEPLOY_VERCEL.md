# 🚀 Guía Completa para Desplegar en Vercel

Esta guía te llevará paso a paso para desplegar tu proyecto de ferretería en Vercel.

---

## 📋 Requisitos Previos

Antes de comenzar, asegúrate de tener:
- ✅ Una cuenta en [GitHub](https://github.com) (gratis)
- ✅ Una cuenta en [Vercel](https://vercel.com) (gratis)
- ✅ Git instalado en tu computadora
- ✅ Tu proyecto con los últimos cambios guardados (commit)

---

## ✅ Estado del Proyecto

**¡Tu proyecto está completamente preparado para el despliegue!**

### Preparación Completada:

- ✅ **React actualizado** a la versión 19.2.1 (última versión)
- ✅ **Todos los errores de TypeScript corregidos** (9 errores resueltos)
- ✅ **Archivo `vercel.json`** creado y configurado para React Router
- ✅ **Build verificado** y funcionando correctamente
- ✅ **Tipos centralizados** - Eliminada duplicación de interfaces
- ✅ **Código optimizado** - Mejor tipado y mantenibilidad

### Correcciones Realizadas:

**Errores de TypeScript Corregidos:**
1. Variables no utilizadas eliminadas (`useState`, `showSuccess`, `index`)
2. Tipos de producto centralizados en `src/types/index.ts`
3. Propiedad `image_url` agregada al tipo `Product`
4. Variables correctamente tipadas (`Product | null` en lugar de `any`)
5. Verificación de propiedades opcionales (`slug`)
6. Hook `useProductManagement` actualizado para usar tipos centralizados

**Configuración de Build:**
- `npm run build` - Build estándar (usado por Vercel)
- `npm run build:check` - Build con validación completa de TypeScript

---

## 🔧 Paso 1: Verificación Final

### 1.1 Verificar que el build funciona

Ejecuta en la terminal para confirmar que todo está en orden:
```bash
npm run build
```

El build debería completarse exitosamente sin errores. Si ves algún problema, revisa los mensajes de error y corrígelos antes de continuar.

**Nota:** El proyecto tiene dos comandos de build disponibles:
- `npm run build` - Build estándar (usado por Vercel)
- `npm run build:check` - Build con validación completa de TypeScript

---

## 📦 Paso 2: Subir el Proyecto a GitHub

### 2.1 Crear un repositorio en GitHub

1. Ve a [GitHub](https://github.com)
2. Haz clic en el botón **"+"** en la esquina superior derecha
3. Selecciona **"New repository"**
4. Completa los datos:
   - **Repository name:** `ferreteria-marketplace` (o el nombre que prefieras)
   - **Description:** "Marketplace multi-vendor para ferreterías"
   - **Visibilidad:** Puedes elegir **Public** o **Private**
   - ⚠️ **NO marques** "Initialize this repository with a README"
5. Haz clic en **"Create repository"**

### 2.2 Conectar tu proyecto local con GitHub

GitHub te mostrará instrucciones. Copia y ejecuta estos comandos en tu terminal (reemplaza `TU_USUARIO` con tu nombre de usuario de GitHub):

```bash
git remote add origin https://github.com/TU_USUARIO/ferreteria-marketplace.git
git branch -M main
git push -u origin main
```

Si te pide usuario y contraseña:
- **Usuario:** Tu nombre de usuario de GitHub
- **Contraseña:** Necesitarás crear un **Personal Access Token** (no tu contraseña normal)
  - Ve a: GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
  - Genera un nuevo token con permisos de `repo`
  - Usa ese token como contraseña

---

## 🌐 Paso 3: Desplegar en Vercel

### 3.1 Crear cuenta en Vercel

1. Ve a [vercel.com](https://vercel.com)
2. Haz clic en **"Sign Up"**
3. Selecciona **"Continue with GitHub"**
4. Autoriza a Vercel para acceder a tu cuenta de GitHub

### 3.2 Importar el proyecto

1. En el dashboard de Vercel, haz clic en **"Add New..."** → **"Project"**
2. Vercel te mostrará tus repositorios de GitHub
3. Busca tu repositorio `ferreteria-marketplace` y haz clic en **"Import"**

### 3.3 Configurar el proyecto

Vercel detectará automáticamente que es un proyecto Vite. Verifica que la configuración sea:

- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Install Command:** `npm install`

### 3.4 Configurar Variables de Entorno (MUY IMPORTANTE)

⚠️ **CRÍTICO:** Si tu proyecto usa Supabase u otras APIs, necesitas configurar las variables de entorno:

1. En la página de configuración del proyecto en Vercel, ve a la sección **"Environment Variables"**
2. Agrega cada variable de entorno que uses en tu proyecto local:

   ```
   VITE_SUPABASE_URL = tu_url_de_supabase
   VITE_SUPABASE_ANON_KEY = tu_clave_anonima_de_supabase
   ```

3. Asegúrate de agregar estas variables para todos los entornos: **Production**, **Preview**, y **Development**

### 3.5 Desplegar

1. Haz clic en **"Deploy"**
2. Vercel comenzará a construir y desplegar tu proyecto
3. Espera unos 2-3 minutos mientras se completa el proceso
4. ¡Listo! Vercel te mostrará la URL de tu proyecto

---

## 🎉 Paso 4: Verificar el Despliegue

1. Haz clic en la URL que Vercel te proporciona (algo como `https://tu-proyecto.vercel.app`)
2. Verifica que tu aplicación funcione correctamente:
   - ✅ La página principal carga
   - ✅ La navegación funciona
   - ✅ Las funciones de autenticación funcionan (si usas Supabase)
   - ✅ Los datos se cargan correctamente

---

## 🔄 Paso 5: Actualizaciones Futuras

Cada vez que quieras actualizar tu proyecto en Vercel:

1. Haz tus cambios en el código local
2. Guarda los cambios con Git:
   ```bash
   git add .
   git commit -m "Descripción de los cambios"
   git push
   ```
3. **¡Automáticamente!** Vercel detectará los cambios y desplegará la nueva versión

---

## 🛠️ Configuración Adicional de Supabase

Si usas Supabase, necesitas agregar tu dominio de Vercel a la lista de URLs permitidas:

1. Ve a tu proyecto en [Supabase](https://supabase.com)
2. Ve a **Authentication** → **URL Configuration**
3. Agrega tu URL de Vercel a:
   - **Site URL:** `https://tu-proyecto.vercel.app`
   - **Redirect URLs:** Agrega `https://tu-proyecto.vercel.app/**`

---

## 🎨 Personalizar el Dominio (Opcional)

Si quieres usar tu propio dominio personalizado:

1. En Vercel, ve a tu proyecto → **Settings** → **Domains**
2. Haz clic en **"Add"**
3. Ingresa tu dominio personalizado
4. Sigue las instrucciones para configurar los DNS

---

## ❓ Solución de Problemas Comunes

### Error: "Build failed"
- Verifica que `npm run build` funcione localmente
- Revisa los logs de Vercel para ver el error específico
- Asegúrate de que todas las dependencias estén en `package.json`

### Error: "Page not found" al navegar
- Verifica que tengas el archivo `vercel.json` configurado correctamente

### Error: "Cannot connect to Supabase"
- Verifica que las variables de entorno estén configuradas en Vercel
- Asegúrate de que la URL de Vercel esté en la lista de URLs permitidas en Supabase

### La página carga pero no hay datos
- Verifica las variables de entorno en Vercel
- Revisa la consola del navegador para ver errores
- Verifica las políticas de seguridad (RLS) en Supabase

---

## 📞 Recursos Adicionales

- [Documentación de Vercel](https://vercel.com/docs)
- [Documentación de Vite](https://vitejs.dev/guide/)
- [Documentación de Supabase](https://supabase.com/docs)

---

## ✅ Checklist Final de Despliegue

Antes de considerar el despliegue completo, verifica:

### Pre-Despliegue:
- [x] El proyecto se construye sin errores (`npm run build`) ✅ **COMPLETADO**
- [x] Todos los errores de TypeScript corregidos ✅ **COMPLETADO**
- [x] Archivo `vercel.json` configurado ✅ **COMPLETADO**
- [ ] El código está subido a GitHub
- [ ] Tienes las credenciales de Supabase listas (URL y Anon Key)

### Durante el Despliegue en Vercel:
- [ ] Repositorio importado en Vercel
- [ ] Variables de entorno configuradas (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)
- [ ] Build Command configurado como `npm run build`
- [ ] Output Directory configurado como `dist`
- [ ] Despliegue iniciado exitosamente

### Post-Despliegue:
- [ ] La aplicación carga correctamente en la URL de Vercel
- [ ] La URL de Vercel está agregada en Supabase (Authentication → URL Configuration)
- [ ] La navegación entre páginas funciona correctamente
- [ ] La autenticación funciona (login/registro)
- [ ] Los productos se cargan correctamente
- [ ] El carrito de compras funciona
- [ ] Las funcionalidades principales están operativas

### Opcional:
- [ ] Dominio personalizado configurado
- [ ] Analytics configurado en Vercel
- [ ] Monitoreo de errores configurado

---

¡Felicidades! 🎊 Tu proyecto ahora está en producción y accesible desde cualquier parte del mundo.
