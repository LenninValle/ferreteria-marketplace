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

## 🔧 Paso 1: Preparar el Proyecto

### 1.1 Crear archivo de configuración para Vercel

Crea un archivo `vercel.json` en la raíz del proyecto con la siguiente configuración:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

Este archivo es necesario para que React Router funcione correctamente en producción.

### 1.2 Verificar que el build funciona

Ejecuta en la terminal:
```bash
npm run build
```

**Si hay errores de TypeScript:**

Tienes dos opciones:

**Opción A: Build sin chequeo de TypeScript (Más rápido)**
Modifica el script de build en `package.json`:
```json
"build": "vite build"
```
(Elimina la parte `tsc -b &&`)

**Opción B: Corregir los errores de TypeScript (Recomendado)**
Revisa los errores y corrígelos antes de continuar. Esto asegura mejor calidad de código.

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

## ✅ Checklist Final

Antes de considerar el despliegue completo, verifica:

- [ ] El proyecto se construye sin errores (`npm run build`)
- [ ] El código está subido a GitHub
- [ ] Las variables de entorno están configuradas en Vercel
- [ ] La URL de Vercel está agregada en Supabase (si aplica)
- [ ] La aplicación carga correctamente en la URL de Vercel
- [ ] Todas las funcionalidades principales funcionan
- [ ] La navegación entre páginas funciona
- [ ] La autenticación funciona (si aplica)

---

¡Felicidades! 🎊 Tu proyecto ahora está en producción y accesible desde cualquier parte del mundo.
