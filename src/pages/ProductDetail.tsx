// src/pages/ProductDetail.tsx - PÁGINA DE DETALLE DE PRODUCTO CON LOADING BUTTONS
import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAppContext } from '../contexts/AppContext'
import { useToast } from '../contexts/ToastContext'
import { Product } from '../types'
import { useRecentlyViewed } from '../hooks/useRecentlyViewed'
import { LoadingButton } from '../components/LoadingButton'

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { supabase, addToCart, selectedBranch, cart } = useAppContext()
  const { error: showError } = useToast()
  
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const [stockByBranch, setStockByBranch] = useState<any[]>([])
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([])
  
  // 🎯 Estados de loading para botones
  const [isAddingToCart, setIsAddingToCart] = useState(false)
  const [isBuyingNow, setIsBuyingNow] = useState(false)

  const { addView } = useRecentlyViewed()
  
  useEffect(() => {
    if (id) {
      loadProductDetail(id)
    }
  }, [id])

  // Tracking de producto visto
  useEffect(() => {
    if (product) {
      addView(product)
    }
  }, [product?.id])

  const loadProductDetail = async (productId: string) => {
    try {
      setLoading(true)

      // Cargar producto
      const { data: productData, error: productError } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .single()

      if (productError) throw productError

      // Cargar stock del producto en todas las sucursales
      const { data: stockData, error: stockError } = await supabase
        .from('stock')
        .select(`
          qty,
          price,
          branches (id, name, address)
        `)
        .eq('product_id', productId)

      if (!stockError) {
        setStockByBranch(stockData || [])
      }

      // Determinar stock y precio según sucursal seleccionada
      let currentStock = 0
      let currentPrice = productData.price

      if (selectedBranch && stockData) {
        const branchStock = stockData.find((s: any) => s.branches?.id === selectedBranch.id)
        if (branchStock) {
          currentStock = branchStock.qty
          currentPrice = branchStock.price || productData.price
        }
      } else if (stockData && stockData.length > 0) {
        currentStock = stockData.reduce((sum: number, s: any) => sum + s.qty, 0)
      }

      const productWithStock: Product = {
        ...productData,
        currentPrice,
        availableQty: currentStock
      }

      setProduct(productWithStock)

      // Cargar productos relacionados (misma categoría)
      if (productData.category) {
        const { data: relatedData } = await supabase
          .from('products')
          .select('*')
          .eq('category', productData.category)
          .neq('id', productId)
          .limit(4)

        if (relatedData) {
          // Obtener stock para productos relacionados
          const productsWithStock = await Promise.all(
            relatedData.map(async (p: any) => {
              const { data: stockData } = await supabase
                .from('stock')
                .select('qty, price, branches(id)')
                .eq('product_id', p.id)

              let qty = 0
              let price = p.price

              if (selectedBranch && stockData) {
                const branchStock = stockData.find((s: any) => s.branches?.id === selectedBranch.id)
                if (branchStock) {
                  qty = branchStock.qty
                  price = branchStock.price || p.price
                }
              }

              return {
                ...p,
                currentPrice: price,
                availableQty: qty
              }
            })
          )
          setRelatedProducts(productsWithStock)
        }
      }

    } catch (error) {
      console.error('Error cargando producto:', error)
      showError('Error al cargar el producto')
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = async () => {
    if (!product) return

    if (product.availableQty <= 0) {
      showError('Producto sin stock')
      return
    }

    setIsAddingToCart(true)
    try {
      const existingCartItem = cart.find(item => item.product.id === product.id)
      const currentCartQty = existingCartItem ? existingCartItem.qty : 0
      
      if (currentCartQty + quantity > product.availableQty) {
        showError(`No hay suficiente stock. Disponible: ${product.availableQty - currentCartQty}`)
        return
      }

      await addToCart(product, quantity)
    } finally {
      setIsAddingToCart(false)
    }
  }

  const handleBuyNow = async () => {
    if (!product) return

    if (product.availableQty <= 0) {
      showError('Producto sin stock')
      return
    }

    setIsBuyingNow(true)
    try {
      const existingCartItem = cart.find(item => item.product.id === product.id)
      const currentCartQty = existingCartItem ? existingCartItem.qty : 0
      
      if (currentCartQty + quantity > product.availableQty) {
        showError(`No hay suficiente stock. Disponible: ${product.availableQty - currentCartQty}`)
        return
      }

      await addToCart(product, quantity)
      navigate('/carrito')
    } finally {
      setIsBuyingNow(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">Cargando producto...</p>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <div className="text-6xl mb-4">❌</div>
        <h2 className="text-2xl font-bold mb-4">Producto no encontrado</h2>
        <Link to="/" className="text-blue-600 hover:underline">
          ← Volver al inicio
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumbs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Link to="/" className="hover:text-blue-600">Inicio</Link>
            <span>›</span>
            <Link to="/" className="hover:text-blue-600">{product.category}</Link>
            <span>›</span>
            <span className="text-gray-900 font-medium truncate">{product.name}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Contenido principal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Galería de imágenes */}
          <div className="space-y-4">
            {/* Imagen principal */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden aspect-square">
              {product.images && product.images.length > 0 ? (
                <img
                  src={product.images[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-100">
                  <span className="text-9xl">📦</span>
                </div>
              )}
            </div>

            {/* Miniaturas */}
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === index
                        ? 'border-blue-600 ring-2 ring-blue-200'
                        : 'border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Información del producto */}
          <div className="space-y-6">
            {/* Título y categoría */}
            <div>
              <span className="inline-block bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full font-semibold mb-3">
                {product.category}
              </span>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
              {product.sku && (
                <p className="text-sm text-gray-500">SKU: {product.sku}</p>
              )}
            </div>

            {/* Precio */}
            <div className="bg-blue-50 rounded-lg p-6">
              <div className="flex items-baseline space-x-3">
                <span className="text-4xl font-bold text-blue-600">
                  S/. {product.currentPrice.toFixed(2)}
                </span>
                {product.price !== product.currentPrice && (
                  <span className="text-xl text-gray-500 line-through">
                    S/. {product.price.toFixed(2)}
                  </span>
                )}
              </div>
              {product.price !== product.currentPrice && (
                <p className="text-sm text-green-600 font-semibold mt-2">
                  ¡Ahorra S/. {(product.price - product.currentPrice).toFixed(2)}!
                </p>
              )}
            </div>

            {/* Stock */}
            <div className="border-t border-b py-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-700 font-medium">Disponibilidad:</span>
                <span className={`font-semibold ${
                  product.availableQty > 10 ? 'text-green-600' :
                  product.availableQty > 0 ? 'text-yellow-600' :
                  'text-red-600'
                }`}>
                  {product.availableQty > 0 ? (
                    <>✓ {product.availableQty} en stock</>
                  ) : (
                    <>✗ Sin stock</>
                  )}
                </span>
              </div>

              {selectedBranch && (
                <p className="text-sm text-gray-600 mt-2">
                  📍 {selectedBranch.name}
                </p>
              )}
            </div>

            {/* Descripción */}
            {product.description && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Descripción:</h3>
                <p className="text-gray-700 leading-relaxed">{product.description}</p>
              </div>
            )}

            {/* Selector de cantidad */}
            {product.availableQty > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cantidad:
                </label>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center border-2 border-gray-300 rounded-lg">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-4 py-2 text-gray-600 hover:bg-gray-100 transition-colors"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, Math.min(product.availableQty, parseInt(e.target.value) || 1)))}
                      className="w-16 text-center py-2 border-l border-r border-gray-300 focus:outline-none"
                      min="1"
                      max={product.availableQty}
                    />
                    <button
                      onClick={() => setQuantity(Math.min(product.availableQty, quantity + 1))}
                      className="px-4 py-2 text-gray-600 hover:bg-gray-100 transition-colors"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-sm text-gray-500">
                    Máximo: {product.availableQty}
                  </span>
                </div>
              </div>
            )}

            {/* Botones de acción con Loading */}
            <div className="space-y-3">
              <LoadingButton
                onClick={handleBuyNow}
                disabled={product.availableQty === 0 || !selectedBranch}
                loading={isBuyingNow}
                loadingText="Procesando..."
                variant="primary"
                fullWidth
                size="lg"
              >
                {product.availableQty === 0 ? '❌ Sin Stock' : '🛒 Comprar Ahora'}
              </LoadingButton>

              <LoadingButton
                onClick={handleAddToCart}
                disabled={product.availableQty === 0 || !selectedBranch || isAddingToCart}
                loading={isAddingToCart}
                loadingText="Agregando..."
                variant="secondary"
                fullWidth
                size="lg"
              >
                Agregar al Carrito
              </LoadingButton>

              {!selectedBranch && (
                <p className="text-sm text-yellow-700 bg-yellow-50 p-3 rounded-lg text-center">
                  ⚠️ Selecciona una sucursal para comprar
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Stock por sucursal */}
        {stockByBranch.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-12">
            <h2 className="text-2xl font-bold mb-6">📍 Disponibilidad por Sucursal</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {stockByBranch.map((stock: any, index: number) => (
                <div
                  key={index}
                  className={`border-2 rounded-lg p-4 ${
                    selectedBranch?.id === stock.branches?.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900">{stock.branches?.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">{stock.branches?.address}</p>
                    </div>
                    {selectedBranch?.id === stock.branches?.id && (
                      <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
                        Actual
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex justify-between items-center">
                    <span className={`text-lg font-bold ${
                      stock.qty > 10 ? 'text-green-600' :
                      stock.qty > 0 ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      {stock.qty > 0 ? `${stock.qty} disponibles` : 'Sin stock'}
                    </span>
                    <span className="text-sm text-gray-600">
                      S/. {(stock.price || product.price).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Productos relacionados */}
        {relatedProducts.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold mb-6">🔗 Productos Relacionados</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {relatedProducts.map((relatedProduct) => (
                <Link
                  key={relatedProduct.id}
                  to={`/producto/${relatedProduct.id}`}
                  className="border rounded-lg p-4 hover:shadow-lg transition-all transform hover:-translate-y-1"
                >
                  <div className="aspect-square bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
                    {relatedProduct.images?.[0] ? (
                      <img
                        src={relatedProduct.images[0]}
                        alt={relatedProduct.name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <span className="text-4xl">📦</span>
                    )}
                  </div>
                  <h3 className="font-semibold text-sm text-gray-900 line-clamp-2 mb-2">
                    {relatedProduct.name}
                  </h3>
                  <p className="text-lg font-bold text-blue-600">
                    S/. {relatedProduct.currentPrice.toFixed(2)}
                  </p>
                  {relatedProduct.availableQty > 0 ? (
                    <p className="text-xs text-green-600 mt-1">✓ En stock</p>
                  ) : (
                    <p className="text-xs text-red-600 mt-1">Sin stock</p>
                  )}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}