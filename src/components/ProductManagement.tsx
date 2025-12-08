import { useState, useEffect, useRef } from 'react';
import { Search, Plus, Edit, Trash2, X, Upload, Download, FileUp, ChevronDown, ChevronUp } from 'lucide-react';
import { uploadProductImage, deleteProductImage } from '../lib/supabase-storage';
import useProductManagement from '../hooks/useProductManagement';
import { useAppContext } from '../contexts/AppContext';
import { Product } from '../types';
import * as XLSX from 'xlsx';

// 🆕 Mejora 5: Interfaces para stock
interface StockInfo {
  branch_id: string;
  branch_name: string;
  qty: number;
  price: number;
}

const ProductManagement = () => {

  const {
    products,
    categories,
    loading,
    createProduct,
    updateProduct,
    deleteProduct
  } = useProductManagement();

  const { hasPermission, supabase } = useAppContext();
  const [checkingPermissions, setCheckingPermissions] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Product | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const [subcategories, setSubcategories] = useState<any[]>([])
  const [filteredSubcategories, setFilteredSubcategories] = useState<any[]>([])

  // 🆕 Mejora 2: Estado de paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);

  // 🆕 Mejora 4: Estado de importación
  const [importing, setImporting] = useState(false);
  const [importResults, setImportResults] = useState<{ success: number, errors: string[] } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 🆕 Mejora 5: Estado de stock por ferretería
  const [productsStock, setProductsStock] = useState<Map<string, StockInfo[]>>(new Map());
  const [loadingStock, setLoadingStock] = useState(false);
  const [expandedProduct, setExpandedProduct] = useState<string | null>(null);

  // 🆕 Mejora 1: Agregado campo SKU
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    subcategory_id: '',
    sku: '',
    image_url: ''
  });
  const [imageFile, setImageFile] = useState<File | null>(null);

  // Verificar permisos con delay
  useEffect(() => {
    const timer = setTimeout(() => setCheckingPermissions(false), 50);
    return () => clearTimeout(timer);
  }, []);

  // Cargar subcategorías
  useEffect(() => {
    loadSubcategories()
  }, [])

  // 🆕 Mejora 5: Cargar stock al cargar productos
  useEffect(() => {
    if (products.length > 0 && !loadingStock) {
      loadStockForProducts();
    }
  }, [products.length]);

  const loadSubcategories = async () => {
    try {
      const { data, error } = await supabase
        .from('subcategories')
        .select('*, categories(name)')
        .eq('is_active', true)
        .order('display_order')

      if (error) throw error
      setSubcategories(data || [])
    } catch (error) {
      console.error('Error loading subcategories:', error)
    }
  }

  // 🆕 Mejora 5 y 6: Cargar stock por ferretería para todos los productos
  const loadStockForProducts = async () => {
    setLoadingStock(true);
    try {
      const { data: stockData, error } = await supabase
        .from('stock')
        .select(`
          product_id,
          branch_id,
          qty,
          price,
          branches:branch_id (
            id,
            name
          )
        `)
        .gt('qty', 0);

      if (error) throw error;

      const stockMap = new Map<string, StockInfo[]>();

      stockData?.forEach((item: any) => {
        const productId = item.product_id;
        const stockInfo: StockInfo = {
          branch_id: item.branch_id,
          branch_name: item.branches?.name || 'Sin nombre',
          qty: item.qty,
          price: item.price || 0
        };

        if (!stockMap.has(productId)) {
          stockMap.set(productId, []);
        }
        stockMap.get(productId)?.push(stockInfo);
      });

      setProductsStock(stockMap);
    } catch (error) {
      console.error('Error loading stock:', error);
    } finally {
      setLoadingStock(false);
    }
  };

  // Filtrar subcategorías según categoría seleccionada
  useEffect(() => {
    if (formData.category) {
      const selectedCat = categories.find(c => c.name === formData.category || c.slug === formData.category)

      if (selectedCat) {
        const filtered = subcategories.filter(s => s.category_id === selectedCat.id)
        setFilteredSubcategories(filtered)
      } else {
        setFilteredSubcategories([])
      }
    } else {
      setFilteredSubcategories([])
    }
  }, [formData.category, categories, subcategories])

  // 🆕 Mejora 1: Filtrado mejorado con búsqueda por SKU
  const filteredProducts = products.filter(product => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.sku && product.sku.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // 🆕 Mejora 2: Calcular productos paginados
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  // 🆕 Mejora 2: Reset página al cambiar filtros
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory]);

  // 🆕 Mejora 5 y 6: Obtener info de stock para un producto
  const getProductStockInfo = (productId: string) => {
    const stock = productsStock.get(productId) || [];
    const totalStock = stock.reduce((sum, s) => sum + s.qty, 0);
    const prices = stock.map(s => s.price).filter(p => p > 0);
    const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
    const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;
    const branchCount = stock.length;

    return { stock, totalStock, minPrice, maxPrice, branchCount };
  };

  // 🆕 Mejora 3: Función de exportación a Excel
  const handleExportExcel = () => {
    try {
      const dataToExport = filteredProducts.map(product => {
        const { totalStock, minPrice, maxPrice, branchCount } = getProductStockInfo(product.id);
        return {
          'SKU': product.sku || 'N/A',
          'Nombre': product.name,
          'Descripción': product.description || '',
          'Categoría': product.category || '',
          'Ferreterías': branchCount,
          'Stock Total': totalStock,
          'Precio Mín': minPrice > 0 ? `S/. ${minPrice.toFixed(2)}` : 'N/A',
          'Precio Máx': maxPrice > 0 ? `S/. ${maxPrice.toFixed(2)}` : 'N/A',
          'Imagen URL': product.images && product.images.length > 0 ? product.images[0] : ''
        };
      });

      const worksheet = XLSX.utils.json_to_sheet(dataToExport);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Productos');

      const columnWidths = [
        { wch: 15 }, { wch: 30 }, { wch: 40 }, { wch: 20 },
        { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 50 }
      ];
      worksheet['!cols'] = columnWidths;

      const fileName = `productos_${new Date().toISOString().split('T')[0]}.xlsx`;
      XLSX.writeFile(workbook, fileName);

      alert(`✅ Exportados ${dataToExport.length} productos a Excel`);
    } catch (error) {
      console.error('Error exportando a Excel:', error);
      alert('❌ Error al exportar productos a Excel');
    }
  };

  // 🆕 Mejora 4: Función de importación desde Excel
  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setImportResults(null);

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      const errors: string[] = [];
      let successCount = 0;

      for (let i = 0; i < jsonData.length; i++) {
        const row: any = jsonData[i];
        const rowNum = i + 2;

        if (!row['Nombre'] || !row['Categoría']) {
          errors.push(`Fila ${rowNum}: Faltan campos requeridos (Nombre o Categoría)`);
          continue;
        }

        const categoryExists = categories.find(c =>
          c.name.toLowerCase() === row['Categoría'].toLowerCase() ||
          (c.slug && c.slug.toLowerCase() === row['Categoría'].toLowerCase())
        );

        if (!categoryExists) {
          errors.push(`Fila ${rowNum}: Categoría "${row['Categoría']}" no existe`);
          continue;
        }

        try {
          await createProduct({
            name: row['Nombre'],
            description: row['Descripción'] || '',
            category: categoryExists.slug,
            sku: row['SKU'] || null,
            price: 0,
            image_url: row['Imagen URL'] || '',
            subcategory_id: null
          });

          successCount++;
        } catch (error) {
          errors.push(`Fila ${rowNum}: Error al crear producto - ${error}`);
        }
      }

      setImportResults({ success: successCount, errors });

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

    } catch (error) {
      console.error('Error importando Excel:', error);
      alert('❌ Error al leer el archivo Excel');
    } finally {
      setImporting(false);
    }
  };

  const handleCreate = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      category: '',
      subcategory_id: '',
      sku: '',
      image_url: ''
    });
    setImageFile(null);
    setImagePreview(null);
    setShowForm(true);
  };

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || '',
      category: product.category || '',
      subcategory_id: product.subcategory_id || '',
      sku: product.sku || '',
      image_url: product.images && product.images.length > 0 ? product.images[0] : ''
    });
    setImagePreview(product.images && product.images.length > 0 ? product.images[0] : null);
    setImageFile(null);
    setShowForm(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setFormData(prev => ({ ...prev, image_url: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);

    try {
      let imageUrl = formData.image_url;

      if (imageFile) {
        const tempId = editingProduct?.id || `temp-${Date.now()}`;
        const uploadedUrl = await uploadProductImage(imageFile, tempId);
        if (uploadedUrl) {
          imageUrl = uploadedUrl;
        }
      }

      const productData = {
        name: formData.name,
        description: formData.description,
        price: 0,
        category: formData.category,
        subcategory_id: formData.subcategory_id || null,
        sku: formData.sku || null,
        image_url: imageUrl
      };

      if (editingProduct) {
        await updateProduct(editingProduct.id, productData);

        if (imageFile && editingProduct.image_url) {
          await deleteProductImage(editingProduct.image_url);
        }
      } else {
        await createProduct(productData);
      }

      setShowForm(false);
      setEditingProduct(null);
      setImageFile(null);
      setImagePreview(null);

    } catch (error) {
      console.error('Error guardando producto:', error);
      alert('Error al guardar el producto. Por favor intenta de nuevo.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = (product: any) => {
    setDeleteConfirm(product);
  };

  const confirmDelete = async () => {
    if (deleteConfirm) {
      try {
        if (deleteConfirm.image_url) {
          await deleteProductImage(deleteConfirm.image_url);
        }

        await deleteProduct(deleteConfirm.id);

        setDeleteConfirm(null);
      } catch (error) {
        console.error('Error eliminando producto:', error);
        alert('Error al eliminar el producto. Por favor intenta de nuevo.');
      }
    }
  };

  if (checkingPermissions) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!hasPermission('administrator')) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          ❌ Solo los administradores pueden gestionar productos.
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <nav className="mb-4 flex items-center gap-2 text-sm">
        <button
          onClick={() => window.location.href = '/admin'}
          className="text-blue-600 hover:text-blue-700 font-medium"
        >
          Dashboard
        </button>
        <span className="text-gray-400">›</span>
        <span className="text-gray-900 font-medium">Productos</span>
      </nav>

      <div className="max-w-7xl mx-auto">
        {loading && (
          <div className="bg-white rounded-lg shadow-md p-12 text-center mb-6">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
            <p className="text-gray-500 text-lg">Cargando productos...</p>
          </div>
        )}

        {!loading && (
          <>
            <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="min-w-0">
                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800 truncate">Gestión de Productos</h1>
                    <p className="text-sm sm:text-base text-gray-600 mt-1">{products.length} productos en total</p>
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap">
                  <label className="flex items-center justify-center gap-2 bg-orange-600 text-white px-4 py-3 rounded-lg hover:bg-orange-700 transition-colors shadow-md whitespace-nowrap cursor-pointer">
                    <FileUp size={20} />
                    <span className="hidden sm:inline">Importar Excel</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".xlsx,.xls"
                      onChange={handleImportExcel}
                      className="hidden"
                      disabled={importing}
                    />
                  </label>

                  <button
                    onClick={handleExportExcel}
                    className="flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors shadow-md whitespace-nowrap"
                  >
                    <Download size={20} />
                    <span className="hidden sm:inline">Exportar Excel</span>
                  </button>

                  <button
                    onClick={handleCreate}
                    className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 sm:px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors shadow-md whitespace-nowrap"
                  >
                    <Plus size={20} />
                    <span className="hidden xs:inline">Nuevo Producto</span>
                    <span className="xs:hidden">Nuevo</span>
                  </button>
                </div>
              </div>

              {importResults && (
                <div className={`mb-4 p-4 rounded-lg ${importResults.errors.length > 0 ? 'bg-yellow-50 border border-yellow-200' : 'bg-green-50 border border-green-200'}`}>
                  <h3 className="font-semibold mb-2">
                    ✅ Importación completada: {importResults.success} productos creados
                  </h3>
                  {importResults.errors.length > 0 && (
                    <div className="mt-2">
                      <p className="font-medium text-sm text-red-700 mb-1">⚠️ Errores encontrados:</p>
                      <ul className="text-sm text-red-600 list-disc list-inside max-h-40 overflow-y-auto">
                        {importResults.errors.map((error, idx) => (
                          <li key={idx}>{error}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <button
                    onClick={() => setImportResults(null)}
                    className="mt-3 text-sm text-gray-600 hover:text-gray-800 underline"
                  >
                    Cerrar
                  </button>
                </div>
              )}

              {importing && (
                <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                    <span className="text-blue-700">Importando productos...</span>
                  </div>
                </div>
              )}

              <div className="flex gap-4 flex-wrap">
                <div className="flex-1 min-w-[250px]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="text"
                      placeholder="Buscar por nombre o SKU..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="all">Todas las categorías</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.slug}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {currentProducts.map((product: any) => {
                const { stock, totalStock, minPrice, maxPrice, branchCount } = getProductStockInfo(product.id);
                const isExpanded = expandedProduct === product.id;

                return (
                  <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow">
                    <div className="h-48 bg-gray-100 flex items-center justify-center">
                      {product.images && product.images.length > 0 ? (
                        <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="text-gray-400 text-6xl">📷</div>
                      )}
                    </div>

                    <div className="p-4">
                      <h3 className="text-xl font-semibold text-gray-800 mb-1">{product.name}</h3>
                      <p className="text-xs text-gray-500 mb-2">SKU: {product.sku || 'N/A'}</p>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description || 'Sin descripción'}</p>

                      {/* 🆕 Mejora 6: Visualización mejorada de precio */}
                      <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                        {branchCount > 0 ? (
                          <>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-semibold text-blue-900">
                                {branchCount} {branchCount === 1 ? 'ferretería' : 'ferreterías'}
                              </span>
                              <span className="text-xs text-blue-700">
                                Stock: {totalStock} unidades
                              </span>
                            </div>
                            {minPrice > 0 && (
                              <div className="text-sm text-blue-800">
                                {minPrice === maxPrice ? (
                                  <span className="font-bold">S/. {minPrice.toFixed(2)}</span>
                                ) : (
                                  <span>S/. {minPrice.toFixed(2)} - S/. {maxPrice.toFixed(2)}</span>
                                )}
                              </div>
                            )}
                          </>
                        ) : (
                          <span className="text-sm text-gray-500">Sin stock disponible</span>
                        )}
                      </div>

                      {/* 🆕 Mejora 5: Vista expandible de stock por ferretería */}
                      {branchCount > 0 && (
                        <button
                          onClick={() => setExpandedProduct(isExpanded ? null : product.id)}
                          className="w-full mb-3 flex items-center justify-center gap-2 text-sm text-blue-600 hover:text-blue-700 py-2 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
                        >
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          {isExpanded ? 'Ocultar' : 'Ver'} stock por ferretería
                        </button>
                      )}

                      {isExpanded && (
                        <div className="mb-3 p-3 bg-gray-50 rounded-lg max-h-60 overflow-y-auto">
                          <h4 className="text-xs font-semibold text-gray-700 mb-2">Stock por Ferretería:</h4>
                          <div className="space-y-2">
                            {stock.map((s, idx) => (
                              <div key={idx} className="flex items-center justify-between text-sm p-2 bg-white rounded border border-gray-200">
                                <div className="flex-1">
                                  <div className="font-medium text-gray-800">{s.branch_name}</div>
                                  <div className="text-xs text-gray-600">{s.qty} unidades</div>
                                </div>
                                <div className="text-right">
                                  <div className="font-semibold text-indigo-600">S/. {s.price.toFixed(2)}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(product)}
                          className="flex-1 flex items-center justify-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors"
                        >
                          <Edit size={18} />
                          Editar
                        </button>
                        <button
                          onClick={() => handleDelete(product)}
                          className="flex-1 flex items-center justify-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 transition-colors"
                        >
                          <Trash2 size={18} />
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredProducts.length === 0 && !loading && (
              <div className="bg-white rounded-lg shadow-md p-12 text-center">
                <p className="text-gray-500 text-lg">No se encontraron productos</p>
              </div>
            )}

            {totalPages > 1 && (
              <div className="mt-6 bg-white rounded-lg shadow-md p-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="px-4 py-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm transition-colors"
                    >
                      ← Anterior
                    </button>
                    <span className="text-sm px-3 text-gray-700">
                      Página {currentPage} de {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm transition-colors"
                    >
                      Siguiente →
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="text-sm text-gray-600">Mostrar:</label>
                    <select
                      value={itemsPerPage}
                      onChange={(e) => {
                        setItemsPerPage(Number(e.target.value));
                        setCurrentPage(1);
                      }}
                      className="border rounded px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      <option value={12}>12 por página</option>
                      <option value={24}>24 por página</option>
                      <option value={48}>48 por página</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
                </h2>
                <button
                  onClick={() => setShowForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                  disabled={uploading}
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre del Producto *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Ej: Martillo Stanley 16oz"
                    disabled={uploading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    SKU
                  </label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={(e) => setFormData(prev => ({ ...prev, sku: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Ej: SKU-001"
                    disabled={uploading}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Código único para identificar el producto
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Descripción
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Descripción del producto..."
                    disabled={uploading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Categoría *
                  </label>
                  <select
                    required
                    value={formData.category}
                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    disabled={uploading}
                  >
                    <option value="">Seleccionar categoría</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.slug}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                {formData.category && filteredSubcategories.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Subcategoría
                    </label>
                    <select
                      value={formData.subcategory_id}
                      onChange={(e) => setFormData(prev => ({ ...prev, subcategory_id: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      disabled={uploading}
                    >
                      <option value="">Sin subcategoría</option>
                      {filteredSubcategories.map(sub => (
                        <option key={sub.id} value={sub.id}>
                          {sub.icon} {sub.name}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">
                      Opcional - ayuda a organizar mejor los productos
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Imagen del Producto
                  </label>

                  {imagePreview ? (
                    <div className="relative">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-48 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
                        disabled={uploading}
                      >
                        <X size={20} />
                      </button>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-indigo-500 transition-colors">
                      <Upload className="mx-auto mb-2 text-gray-400" size={48} />
                      <label className={`cursor-pointer ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                        <span className="text-indigo-600 hover:text-indigo-700">Subir imagen</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                          disabled={uploading}
                        />
                      </label>
                      <p className="text-sm text-gray-500 mt-1">PNG, JPG, WEBP hasta 5MB</p>
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={uploading}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={uploading}
                  >
                    {uploading ? 'Guardando...' : (editingProduct ? 'Guardar Cambios' : 'Crear Producto')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Confirmar Eliminación</h3>
            <p className="text-gray-600 mb-6">
              ¿Estás seguro de que deseas eliminar <strong>{deleteConfirm.name}</strong>? Esta acción no se puede deshacer.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductManagement;