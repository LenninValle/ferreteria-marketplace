// src/components/NavigationProgress.tsx - VERSIÓN FINAL PROFESIONAL ✨
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

export function NavigationProgress() {
  const [progress, setProgress] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const location = useLocation()

  useEffect(() => {
    // Iniciar animación cuando cambia la ruta
    setIsAnimating(true)
    setProgress(0)

    // Progreso más rápido pero visible - 0.8 segundos total
    const timer1 = setTimeout(() => setProgress(30), 50)
    const timer2 = setTimeout(() => setProgress(60), 200)
    const timer3 = setTimeout(() => setProgress(85), 400)
    const timer4 = setTimeout(() => {
      setProgress(100)
      // Mantener en 100% un momento antes de ocultar
      setTimeout(() => {
        setIsAnimating(false)
        setProgress(0)
      }, 200)
    }, 600)

    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
      clearTimeout(timer3)
      clearTimeout(timer4)
    }
  }, [location.pathname])

  if (!isAnimating) return null

  return (
    <div 
      className="fixed top-0 left-0 right-0 h-1 bg-transparent"
      style={{ 
        zIndex: 9999,
        pointerEvents: 'none'
      }}
    >
      <div
        className="h-full bg-gradient-to-r from-blue-500 via-blue-600 to-purple-600 transition-all duration-300 ease-out shadow-md"
        style={{ 
          width: `${progress}%`,
          boxShadow: '0 0 10px rgba(59, 130, 246, 0.5)'  // Glow effect
        }}
      >
        {/* Efecto brillante */}
        <div className="h-full w-full bg-gradient-to-r from-transparent via-white to-transparent opacity-30 animate-shimmer" />
        
        {/* Punto brillante al final */}
        <div className="absolute right-0 top-0 w-2 h-full bg-white opacity-50 blur-sm" />
      </div>
    </div>
  )
}

// CSS para el efecto shimmer
const styles = `
  @keyframes shimmer {
    0% {
      transform: translateX(-100%);
    }
    100% {
      transform: translateX(100%);
    }
  }
  
  .animate-shimmer {
    animation: shimmer 1s infinite;
  }
`

// Inyectar estilos
if (typeof document !== 'undefined') {
  const styleId = 'navigation-progress-styles'
  if (!document.getElementById(styleId)) {
    const styleSheet = document.createElement('style')
    styleSheet.id = styleId
    styleSheet.textContent = styles
    document.head.appendChild(styleSheet)
  }
}