// src/pages/AuthPage.tsx - Ajustado a pantalla completa con todo visible
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppContext } from '../contexts/AppContext'
import { useToast } from '../contexts/ToastContext'

type AuthMode = 'login' | 'register'

export default function AuthPage() {
  const { supabase, user } = useAppContext()
  const navigate = useNavigate()
  const { success, error: showError } = useToast()
  
  const [mode, setMode] = useState<AuthMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (user) {
      const isAdmin = user.email === 'diarionoticias9@gmail.com'
      navigate(isAdmin ? '/admin' : '/', { replace: true })
    }
  }, [user, navigate])

  useEffect(() => {
    setError('')
    setConfirmPassword('')
  }, [mode])

  const handleModeChange = () => {
    setMode(mode === 'login' ? 'register' : 'login')
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password })
      if (authError) throw authError
      success('¡Bienvenido de vuelta!')
      setTimeout(() => {
        const isAdmin = data.user?.email === 'diarionoticias9@gmail.com'
        navigate(isAdmin ? '/admin' : '/', { replace: true })
      }, 500)
    } catch (err: any) {
      setError(err.message || 'Error al iniciar sesión')
      showError(err.message || 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden')
      showError('Las contraseñas no coinciden')
      setLoading(false)
      return
    }

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres')
      showError('La contraseña debe tener al menos 6 caracteres')
      setLoading(false)
      return
    }

    try {
      const { error: authError } = await supabase.auth.signUp({ email, password })
      if (authError) throw authError
      success('¡Cuenta creada! Revisa tu email para confirmar.')
      handleModeChange()
      setPassword('')
      setConfirmPassword('')
    } catch (err: any) {
      setError(err.message || 'Error al crear cuenta')
      showError(err.message || 'Error al crear cuenta')
    } finally {
      setLoading(false)
    }
  }

  const handleOAuthLogin = async (provider: 'google' | 'facebook' | 'github') => {
    try {
      setLoading(true)
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: `${window.location.origin}/` }
      })
      if (error) throw error
    } catch (err: any) {
      showError(`Error con ${provider}: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async () => {
    if (!email) {
      showError('Por favor ingresa tu email primero')
      return
    }

    try {
      setLoading(true)
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`
      })
      if (error) throw error
      success('Revisa tu email para restablecer tu contraseña')
    } catch (err: any) {
      showError(err.message || 'Error al enviar email de recuperación')
    } finally {
      setLoading(false)
    }
  }

  if (user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Redirigiendo...</p>
        </div>
      </div>
    )
  }

  return (
<div 
  className="flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-50 py-4 px-2 sm:px-4" 
  style={{ perspective: '1500px', minHeight: '85vh' }}
>
      <div className="relative w-full max-w-6xl" style={{ transformStyle: 'preserve-3d' }}>
        
        {/* LOGIN (Frente) */}
        <div
          className={`transition-all duration-700 ease-in-out ${
            mode === 'register' ? 'opacity-0 pointer-events-none absolute inset-0' : 'opacity-100 relative'
          }`}
          style={{ 
            transformStyle: 'preserve-3d', 
            backfaceVisibility: 'hidden',
            transform: mode === 'register' ? 'rotateY(180deg)' : 'rotateY(0deg)'
          }}
        >
          <div className="flex flex-col lg:flex-row rounded-3xl shadow-2xl overflow-hidden bg-white">
            {/* Panel Bienvenida LOGIN */}
            <div className="lg:w-1/2 bg-gradient-to-br from-blue-600 via-blue-500 to-blue-700 p-6 lg:p-10 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute inset-0">
                <div className="absolute top-0 right-0 w-64 h-64 lg:w-96 lg:h-96 bg-blue-400 rounded-full opacity-20 -mr-32 lg:-mr-48 -mt-32 lg:-mt-48 animate-pulse"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 lg:w-64 lg:h-64 bg-blue-800 rounded-full opacity-20 -ml-24 lg:-ml-32 -mb-24 lg:-mb-32 animate-pulse" style={{ animationDelay: '1s' }}></div>
              </div>
              
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 lg:w-12 lg:h-12 bg-white rounded-xl flex items-center justify-center shadow-lg">
                    <span className="text-xl lg:text-2xl">🛠️</span>
                  </div>
                  <span className="text-white text-xl lg:text-2xl font-bold">Ferretería</span>
                </div>
                
                <div className="text-white space-y-4 max-w-md">
                  <h1 className="text-3xl lg:text-5xl font-bold leading-tight">¡Hola, Bienvenido!</h1>
                  <p className="text-blue-100 text-base lg:text-lg">¿Aún no tienes una cuenta?</p>
                  <button onClick={handleModeChange} disabled={loading} className="px-6 lg:px-8 py-2 lg:py-2.5 bg-white/10 backdrop-blur-sm text-white rounded-lg border-2 border-white hover:bg-white hover:text-blue-600 transition-all duration-300 font-semibold disabled:opacity-50 transform hover:scale-105 text-sm lg:text-base">
                    Registrarse →
                  </button>
                </div>
              </div>

              <div className="relative z-10 text-blue-100 text-xs lg:text-sm mt-4">
                <p>© 2025 Ferretería. Todos los derechos reservados.</p>
              </div>
            </div>

            {/* Formulario LOGIN */}
            <div className="lg:w-1/2 flex items-center justify-center p-6 lg:p-8 bg-white">
              <div className="w-full max-w-md space-y-3.5">
                <div className="text-center lg:text-left">
                  <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">Iniciar Sesión</h2>
                  <p className="text-sm text-gray-600">Ingresa tus credenciales para continuar</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-3.5">
                  <div>
                    <label htmlFor="email-login" className="block text-sm font-medium text-gray-700 mb-1.5">Correo Electrónico</label>
                    <input id="email-login" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 lg:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" placeholder="tu@email.com" />
                  </div>

                  <div>
                    <label htmlFor="password-login" className="block text-sm font-medium text-gray-700 mb-1.5">Contraseña</label>
                    <div className="relative">
                      <input id="password-login" type={showPassword ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 lg:py-2.5 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" placeholder="Tu contraseña" />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          {showPassword ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /> : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />}
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button type="button" onClick={handleForgotPassword} className="text-xs lg:text-sm text-blue-600 hover:text-blue-700 font-medium">¿Olvidaste tu contraseña?</button>
                  </div>

                  {error && <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-xs">{error}</div>}

                  <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-all disabled:opacity-50 shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-sm">
                    {loading ? 'Procesando...' : 'Iniciar Sesión'}
                  </button>
                </form>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-300"></div></div>
                  <div className="relative flex justify-center text-xs"><span className="px-3 bg-white text-gray-500">O continúa con</span></div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <button onClick={() => handleOAuthLogin('google')} disabled={loading} className="p-2.5 border rounded-lg hover:bg-gray-50 transition" title="Google">
                    <svg className="w-5 h-5 mx-auto" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                  </button>
                  <button onClick={() => handleOAuthLogin('facebook')} disabled={loading} className="p-2.5 border rounded-lg hover:bg-gray-50 transition" title="Facebook">
                    <svg className="w-5 h-5 mx-auto" fill="#1877F2" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                  </button>
                  <button onClick={() => handleOAuthLogin('github')} disabled={loading} className="p-2.5 border rounded-lg hover:bg-gray-50 transition" title="GitHub">
                    <svg className="w-5 h-5 mx-auto" fill="#181717" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                  </button>
                </div>

                <div className="text-center pt-3 border-t">
                  <p className="text-xs text-gray-600 mb-1.5">¿No tienes cuenta?</p>
                  <button onClick={handleModeChange} disabled={loading} className="text-sm text-blue-600 font-semibold hover:text-blue-700">Crear cuenta</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* REGISTER (Reverso) */}
        <div
          className={`transition-all duration-700 ease-in-out ${
            mode === 'login' ? 'opacity-0 pointer-events-none absolute inset-0' : 'opacity-100 relative'
          }`}
          style={{ 
            transformStyle: 'preserve-3d', 
            backfaceVisibility: 'hidden',
            transform: mode === 'login' ? 'rotateY(-180deg)' : 'rotateY(0deg)'
          }}
        >
          <div className="flex flex-col lg:flex-row rounded-3xl shadow-2xl overflow-hidden bg-white">
            {/* Formulario REGISTER */}
            <div className="lg:w-1/2 flex items-center justify-center p-6 lg:p-8 bg-white order-2 lg:order-1">
              <div className="w-full max-w-md space-y-1.5">
                <div className="text-center lg:text-left">
                  <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">Crear Cuenta</h2>
                  <p className="text-sm text-gray-600">Completa el formulario para registrarte</p>
                </div>

                <form onSubmit={handleRegister} className="space-y-1.5">
                  <div>
                    <label htmlFor="email-register" className="block text-sm font-medium text-gray-700 mb-1.5">Correo Electrónico</label>
                    <input id="email-register" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 lg:py-3.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" placeholder="tu@email.com" />
                  </div>

                  <div>
                    <label htmlFor="password-register" className="block text-sm font-medium text-gray-700 mb-1.5">Contraseña</label>
                    <input id="password-register" type={showPassword ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 lg:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" placeholder="Tu contraseña" />
                  </div>

                  <div>
                    <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700 mb-1.5">Confirmar Contraseña</label>
                    <input id="confirm-password" type={showPassword ? 'text' : 'password'} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-3 py-2 lg:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" placeholder="Confirma tu contraseña" />
                  </div>

                  {error && <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-xs">{error}</div>}

                  <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-all disabled:opacity-50 shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-sm">
                    {loading ? 'Procesando...' : 'Registrarse'}
                  </button>
                </form>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-300"></div></div>
                  <div className="relative flex justify-center text-xs"><span className="px-3 bg-white text-gray-500">O continúa con</span></div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <button onClick={() => handleOAuthLogin('google')} disabled={loading} className="p-2.5 border rounded-lg hover:bg-gray-50 transition" title="Google">
                    <svg className="w-5 h-5 mx-auto" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                  </button>
                  <button onClick={() => handleOAuthLogin('facebook')} disabled={loading} className="p-2.5 border rounded-lg hover:bg-gray-50 transition" title="Facebook">
                    <svg className="w-5 h-5 mx-auto" fill="#1877F2" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                  </button>
                  <button onClick={() => handleOAuthLogin('github')} disabled={loading} className="p-2.5 border rounded-lg hover:bg-gray-50 transition" title="GitHub">
                    <svg className="w-5 h-5 mx-auto" fill="#181717" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                  </button>
                </div>

                <div className="text-center pt-3 border-t">
                  <p className="text-xs text-gray-600 mb-1.5">¿Ya tienes cuenta?</p>
                  <button onClick={handleModeChange} disabled={loading} className="text-sm text-blue-600 font-semibold hover:text-blue-700">Iniciar sesión</button>
                </div>
              </div>
            </div>

            {/* Panel Bienvenida REGISTER */}
            <div className="lg:w-1/2 bg-gradient-to-br from-blue-600 via-blue-500 to-blue-700 p-6 lg:p-10 flex flex-col justify-between relative overflow-hidden order-1 lg:order-2">
              <div className="absolute inset-0">
                <div className="absolute top-0 right-0 w-64 h-64 lg:w-96 lg:h-96 bg-blue-400 rounded-full opacity-20 -mr-32 lg:-mr-48 -mt-32 lg:-mt-48 animate-pulse"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 lg:w-64 lg:h-64 bg-blue-800 rounded-full opacity-20 -ml-24 lg:-ml-32 -mb-24 lg:-mb-32 animate-pulse" style={{ animationDelay: '1s' }}></div>
              </div>
              
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 lg:w-12 lg:h-12 bg-white rounded-xl flex items-center justify-center shadow-lg">
                    <span className="text-xl lg:text-2xl">🛠️</span>
                  </div>
                  <span className="text-white text-xl lg:text-2xl font-bold">Ferretería</span>
                </div>
                
                <div className="text-white space-y-4 max-w-md">
                  <h1 className="text-3xl lg:text-5xl font-bold leading-tight">¡Únete a Nosotros!</h1>
                  <p className="text-blue-100 text-base lg:text-lg">¿Ya tienes una cuenta?</p>
                  <button onClick={handleModeChange} disabled={loading} className="px-6 lg:px-8 py-2 lg:py-2.5 bg-white/10 backdrop-blur-sm text-white rounded-lg border-2 border-white hover:bg-white hover:text-blue-600 transition-all duration-300 font-semibold disabled:opacity-50 transform hover:scale-105 text-sm lg:text-base">
                    ← Iniciar Sesión
                  </button>
                </div>
              </div>

              <div className="relative z-10 text-blue-100 text-xs lg:text-sm mt-4">
                <p>© 2025 Ferretería. Todos los derechos reservados.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}