// src/components/Skeleton.tsx - COMPONENTES BASE DE SKELETON
import { ReactNode } from 'react'

interface SkeletonProps {
  className?: string
  children?: ReactNode
}

// Skeleton base
export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div 
      className={`animate-pulse bg-gray-200 rounded ${className}`}
      aria-label="Cargando..."
    />
  )
}

// Skeleton de texto
export function SkeletonText({ lines = 3, className = '' }: { lines?: number, className?: string }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton 
          key={i}
          className={`h-4 ${i === lines - 1 ? 'w-2/3' : 'w-full'}`}
        />
      ))}
    </div>
  )
}

// Skeleton de imagen
export function SkeletonImage({ className = '' }: SkeletonProps) {
  return (
    <Skeleton className={`aspect-square ${className}`} />
  )
}

// Skeleton de card de producto
export function SkeletonProductCard() {
  return (
    <div className="bg-white rounded-lg shadow-md border-2 border-gray-200 overflow-hidden">
      {/* Imagen */}
      <SkeletonImage className="w-full h-48" />
      
      {/* Contenido */}
      <div className="p-4">
        {/* Categoría */}
        <Skeleton className="h-3 w-20 mb-2" />
        
        {/* Título */}
        <Skeleton className="h-5 w-full mb-2" />
        <Skeleton className="h-5 w-3/4 mb-3" />
        
        {/* Precio */}
        <div className="flex items-center justify-between mb-3">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-4 w-16" />
        </div>
        
        {/* Stock */}
        <Skeleton className="h-4 w-32 mb-3" />
        
        {/* Botones */}
        <div className="flex gap-2">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-10" />
        </div>
      </div>
    </div>
  )
}

// Skeleton de grid de productos
export function SkeletonProductGrid({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonProductCard key={i} />
      ))}
    </div>
  )
}

// Skeleton de detalle de producto
export function SkeletonProductDetail() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Galería de imágenes */}
        <div>
          <SkeletonImage className="w-full h-96 mb-4" />
          <div className="grid grid-cols-4 gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="aspect-square" />
            ))}
          </div>
        </div>
        
        {/* Información */}
        <div>
          {/* Categoría */}
          <Skeleton className="h-4 w-32 mb-4" />
          
          {/* Título */}
          <Skeleton className="h-8 w-full mb-2" />
          <Skeleton className="h-8 w-2/3 mb-4" />
          
          {/* Rating */}
          <Skeleton className="h-5 w-40 mb-6" />
          
          {/* Precio */}
          <Skeleton className="h-10 w-48 mb-6" />
          
          {/* Descripción */}
          <SkeletonText lines={5} className="mb-6" />
          
          {/* Selectores */}
          <Skeleton className="h-12 w-full mb-4" />
          <Skeleton className="h-12 w-full mb-4" />
          
          {/* Botones */}
          <div className="flex gap-3">
            <Skeleton className="h-12 flex-1" />
            <Skeleton className="h-12 w-12" />
          </div>
        </div>
      </div>
    </div>
  )
}

// Skeleton de lista de carrito
export function SkeletonCartItem() {
  return (
    <div className="bg-white rounded-lg shadow-md border-2 border-gray-200 p-4">
      <div className="flex gap-4">
        {/* Imagen */}
        <Skeleton className="w-24 h-24 flex-shrink-0" />
        
        {/* Contenido */}
        <div className="flex-1">
          <Skeleton className="h-5 w-3/4 mb-2" />
          <Skeleton className="h-4 w-24 mb-3" />
          
          <div className="flex items-center justify-between">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-6 w-24" />
          </div>
        </div>
        
        {/* Botón eliminar */}
        <Skeleton className="w-10 h-10 flex-shrink-0" />
      </div>
    </div>
  )
}

// Skeleton de tabla
export function SkeletonTable({ rows = 5, cols = 4 }: { rows?: number, cols?: number }) {
  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      {/* Header */}
      <div className="bg-gray-50 border-b border-gray-200 p-4">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {Array.from({ length: cols }).map((_, i) => (
            <Skeleton key={i} className="h-5" />
          ))}
        </div>
      </div>
      
      {/* Rows */}
      <div className="divide-y divide-gray-200">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="p-4">
            <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
              {Array.from({ length: cols }).map((_, colIndex) => (
                <Skeleton key={colIndex} className="h-4" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Skeleton de lista (genérico)
export function SkeletonList({ items = 5, className = '' }: { items?: number, className?: string }) {
  return (
    <div className={`space-y-4 ${className}`}>
      {Array.from({ length: items }).map((_, i) => (
        <div key={i} className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center gap-4">
            <Skeleton className="w-12 h-12 rounded-full flex-shrink-0" />
            <div className="flex-1">
              <Skeleton className="h-5 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}