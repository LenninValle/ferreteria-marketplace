# 🔐 Sistema de Recuperación de Contraseña

## 📋 Descripción General

El sistema de recuperación de contraseña permite a los usuarios restablecer su contraseña en caso de olvido, utilizando Supabase Auth para gestionar todo el proceso de forma segura.

---

## 🔄 Flujo Completo del Proceso

### **1️⃣ Usuario Solicita Recuperación**

**Ubicación**: Modal de autenticación (AuthModal)

1. El usuario hace clic en **"Iniciar Sesión"** desde el header
2. En el modal de login, hace clic en **"¿Olvidaste tu contraseña?"**
3. El modal cambia al modo `forgot-password`
4. El usuario ingresa su **email registrado**
5. Hace clic en **"Enviar Enlace de Recuperación"**

**Código relevante**:
```typescript
const handleForgotPassword = async (e: React.FormEvent) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
    })
    // Envía email con enlace de recuperación
}
```

---

### **2️⃣ Supabase Envía Email**

**Proceso automático**:
- Supabase Auth envía un email al usuario
- El email contiene un **enlace seguro** con un token temporal
- El enlace redirige a: `https://tu-dominio.com/reset-password#access_token=...&type=recovery`

**Configuración requerida en Supabase**:
1. Ve a **Authentication > Email Templates**
2. Personaliza la plantilla "Reset Password"
3. Asegúrate de que el `{{ .ConfirmationURL }}` apunte a tu dominio

---

### **3️⃣ Usuario Hace Clic en el Enlace**

**Ubicación**: Email del usuario

1. El usuario abre su bandeja de entrada
2. Encuentra el email de recuperación
3. Hace clic en el enlace
4. Es redirigido a `/reset-password` con el token en el hash de la URL

---

### **4️⃣ Página de Restablecimiento**

**Ubicación**: `/reset-password` (ResetPassword.tsx)

1. La página verifica que el parámetro `type=recovery` esté presente
2. Muestra un formulario para ingresar:
   - Nueva contraseña (mínimo 6 caracteres)
   - Confirmación de contraseña
3. El usuario completa el formulario
4. Hace clic en **"Actualizar Contraseña"**

**Código relevante**:
```typescript
const handleSubmit = async (e: React.FormEvent) => {
    const { error } = await supabase.auth.updateUser({ password })
    // Actualiza la contraseña del usuario
}
```

---

### **5️⃣ Confirmación y Redirección**

1. Supabase actualiza la contraseña
2. Se muestra un mensaje de éxito
3. Después de 2 segundos, redirige a la página de inicio
4. El usuario puede iniciar sesión con su nueva contraseña

---

## 🎨 Interfaz de Usuario

### **Modal de Recuperación**

```
┌─────────────────────────────────┐
│  Recuperar Contraseña       [X] │
├─────────────────────────────────┤
│                                 │
│  ℹ️ Ingresa tu email y te      │
│     enviaremos un enlace...     │
│                                 │
│  Email                          │
│  ┌───────────────────────────┐ │
│  │ tu@email.com              │ │
│  └───────────────────────────┘ │
│                                 │
│  ┌───────────────────────────┐ │
│  │ Enviar Enlace de Recup... │ │
│  └───────────────────────────┘ │
│                                 │
│  ¿Recordaste tu contraseña?     │
│  Volver al inicio de sesión     │
└─────────────────────────────────┘
```

### **Página de Restablecimiento**

```
┌─────────────────────────────────┐
│         🔑                      │
│  Restablecer Contraseña         │
│  Ingresa tu nueva contraseña    │
│                                 │
│  Nueva Contraseña               │
│  ┌───────────────────────────┐ │
│  │ ••••••••              👁️  │ │
│  └───────────────────────────┘ │
│  Mínimo 6 caracteres            │
│                                 │
│  Confirmar Nueva Contraseña     │
│  ┌───────────────────────────┐ │
│  │ ••••••••                  │ │
│  └───────────────────────────┘ │
│                                 │
│  ┌───────────────────────────┐ │
│  │ Actualizar Contraseña     │ │
│  └───────────────────────────┘ │
│                                 │
│  ← Volver al inicio             │
└─────────────────────────────────┘
```

---

## ⚙️ Configuración en Supabase

### **1. Configurar URL de Redirección**

En el dashboard de Supabase:

1. Ve a **Authentication > URL Configuration**
2. Agrega tu URL de producción en **Site URL**: `https://tu-dominio.com`
3. Agrega en **Redirect URLs**:
   - `http://localhost:5173/reset-password` (desarrollo)
   - `https://tu-dominio.com/reset-password` (producción)

### **2. Personalizar Email Template**

1. Ve a **Authentication > Email Templates**
2. Selecciona **"Reset Password"**
3. Personaliza el contenido:

```html
<h2>Restablecer Contraseña</h2>
<p>Hola,</p>
<p>Recibimos una solicitud para restablecer tu contraseña.</p>
<p>Haz clic en el siguiente enlace para crear una nueva contraseña:</p>
<p><a href="{{ .ConfirmationURL }}">Restablecer Contraseña</a></p>
<p>Si no solicitaste este cambio, puedes ignorar este email.</p>
<p>Este enlace expirará en 24 horas.</p>
```

### **3. Configurar SMTP (Opcional)**

Para emails personalizados en producción:

1. Ve a **Project Settings > Auth**
2. Configura tu servidor SMTP personalizado
3. O usa el servicio de email de Supabase (limitado)

---

## 🔒 Seguridad

### **Características de Seguridad Implementadas**:

✅ **Token temporal**: El enlace de recuperación expira en 24 horas
✅ **Un solo uso**: El token se invalida después de usarlo
✅ **Validación de email**: Solo se envía a emails registrados
✅ **Contraseña segura**: Mínimo 6 caracteres requeridos
✅ **Confirmación**: Requiere ingresar la contraseña dos veces
✅ **Hash seguro**: Supabase hashea las contraseñas automáticamente

### **Protecciones Adicionales**:

- No se revela si un email existe o no (previene enumeración de usuarios)
- El token va en el hash de la URL (#), no en query params
- Supabase maneja toda la lógica de seguridad

---

## 🧪 Testing del Sistema

### **Checklist de Pruebas**:

- [ ] **Solicitar recuperación con email válido**
  - Verificar que se muestra mensaje de éxito
  - Verificar que llega el email

- [ ] **Solicitar recuperación con email inválido**
  - Verificar que NO se revela si el email existe
  - Verificar mensaje genérico de éxito

- [ ] **Hacer clic en enlace de recuperación**
  - Verificar redirección a `/reset-password`
  - Verificar que se muestra el formulario

- [ ] **Ingresar contraseñas que no coinciden**
  - Verificar mensaje de error

- [ ] **Ingresar contraseña muy corta**
  - Verificar validación de mínimo 6 caracteres

- [ ] **Actualizar contraseña exitosamente**
  - Verificar mensaje de éxito
  - Verificar redirección a inicio
  - Verificar login con nueva contraseña

- [ ] **Intentar usar el mismo enlace dos veces**
  - Verificar que el token se invalida

- [ ] **Intentar usar enlace expirado (>24h)**
  - Verificar mensaje de error apropiado

---

## 🐛 Troubleshooting

### **Problema: No llega el email**

**Soluciones**:
1. Verificar carpeta de spam
2. Verificar configuración SMTP en Supabase
3. Revisar límites de envío de Supabase (10 emails/hora en plan gratuito)
4. Verificar que el email está registrado en el sistema

### **Problema: Error "Invalid recovery token"**

**Soluciones**:
1. El enlace ya fue usado
2. El enlace expiró (>24 horas)
3. Solicitar un nuevo enlace de recuperación

### **Problema: Redirección incorrecta**

**Soluciones**:
1. Verificar **Site URL** en Supabase
2. Verificar **Redirect URLs** en Supabase
3. Verificar que el parámetro `redirectTo` en el código sea correcto

---

## 📱 Experiencia Móvil

El sistema es completamente responsive:

- ✅ Modal optimizado para pantallas pequeñas
- ✅ Formularios táctiles amigables
- ✅ Botones de tamaño adecuado
- ✅ Mensajes claros y concisos

---

## 🎯 Mejoras Futuras

Posibles mejoras para implementar:

1. **Autenticación de dos factores (2FA)**
2. **Historial de cambios de contraseña**
3. **Notificación de cambio de contraseña** (email de confirmación)
4. **Preguntas de seguridad** adicionales
5. **Límite de intentos** de recuperación
6. **Verificación por SMS** como alternativa

---

## 📞 Soporte

Si tienes problemas con la recuperación de contraseña:

1. Verifica que tu email esté registrado
2. Revisa la carpeta de spam
3. Espera unos minutos (el email puede tardar)
4. Contacta al soporte si el problema persiste

---

**Última actualización**: Noviembre 2025
**Versión**: 1.0.0
