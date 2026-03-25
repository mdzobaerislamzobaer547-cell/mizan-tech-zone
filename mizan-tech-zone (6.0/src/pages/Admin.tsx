import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { Users, Package, Coins, Activity, Plus, Edit2, Trash2, Search, X, FileText } from 'lucide-react';
import { generateReceipt as generatePDFReceipt } from '../utils/receiptGenerator';
import { supabase, withTimeout } from '../lib/supabase';
import { Product } from '../types';

const Admin = () => {
  const { user, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'inStock' | 'outOfStock'>('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    image: '',
    features: '',
    stock: '',
    productId: ''
  });
  const [toolSearchQuery, setToolSearchQuery] = useState('');
  const [toolCategoryFilter, setToolCategoryFilter] = useState('All');
  const [selectedToolProducts, setSelectedToolProducts] = useState<{product: Product, quantity: number}[]>([]);
  const [toolPaymentMethod, setToolPaymentMethod] = useState('Cash Manual');
  const [toolDigitalProvider, setToolDigitalProvider] = useState('bKash');
  const [discountType, setDiscountType] = useState<'amount' | 'percent'>('amount');

  useEffect(() => {
    fetchProducts();
    fetchOrders();

    const channel = supabase
      .channel('products-channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        fetchProducts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchOrders = async () => {
    try {
      const { data, error } = (await withTimeout(
        supabase.from('orders').select('*').order('created_at', { ascending: false }) as any
      )) as any;
      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const { data, error } = (await withTimeout(
        supabase.from('products').select('*').order('created_at', { ascending: false }) as any
      )) as any;
      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    setErrorMsg(null);
    try {
      let imageUrl = newProduct.image || 'https://picsum.photos/seed/tech/800/800';
      
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${fileName}`;
        
        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(filePath, imageFile);
          
        if (uploadError) throw uploadError;
        
        const { data: { publicUrl } } = supabase.storage
          .from('product-images')
          .getPublicUrl(filePath);
          
        imageUrl = publicUrl;
      }

      const featuresArray = newProduct.features.split(',').map(f => f.trim()).filter(f => f);
      
      const productData = {
        name: newProduct.name,
        description: newProduct.description,
        price: parseFloat(newProduct.price) || 0,
        stock: parseInt(newProduct.stock, 10) || 0,
        category: newProduct.category,
        image: imageUrl,
        features: featuresArray,
        productId: newProduct.productId
      };

      if (editingId) {
        const { error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingId);
        if (error) throw error;
        setSuccessMsg('Product updated successfully!');
      } else {
        const { error } = await supabase
          .from('products')
          .insert([{ ...productData, rating: 4.5, reviews: 0 }]);
        if (error) throw error;
        setSuccessMsg('Product added successfully!');
      }
      
      setShowAddModal(false);
      setNewProduct({ name: '', description: '', price: '', category: '', image: '', features: '', stock: '', productId: '' });
      setImageFile(null);
      setEditingId(null);
      fetchProducts();
    } catch (error: any) {
      console.error("Error saving product:", error);
      setErrorMsg('Error saving product: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productToDelete);
      
      if (error) throw error;
      
      fetchProducts();
      setSuccessMsg('Product deleted successfully!');
    } catch (error: any) {
      setErrorMsg('Error deleting product: ' + error.message);
    } finally {
      setProductToDelete(null);
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId);
      
      if (error) throw error;
      
      fetchOrders();
      setSuccessMsg(`Order status updated to ${status}!`);
    } catch (error: any) {
      setErrorMsg(`Error updating order: ` + error.message);
    }
  };

  const confirmOrder = async (order: any) => {
    try {
      setLoading(true);
      setErrorMsg(null);
      
      let response;
      let apiFailed = false;

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);

        response = await fetch('/api/confirm-order', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          signal: controller.signal,
          body: JSON.stringify({
            orderId: order.id,
            order: order
          }),
        });

        clearTimeout(timeoutId);
        if (response && response.status === 404) apiFailed = true;
      } catch (e) {
        apiFailed = true;
      }

      if (apiFailed) {
        // Fallback: Direct Supabase update for static deployments
        const { error: updateError } = await supabase
          .from('orders')
          .update({ status: 'processing' })
          .eq('id', order.id);
        
        if (updateError) throw updateError;

        // Deduct stock manually
        if (order.items) {
          for (const item of order.items) {
            const { data: product } = await supabase
              .from('products')
              .select('stock')
              .eq('id', item.id)
              .single();
            
            if (product) {
              const newStock = Math.max(0, (product.stock || 0) - (item.quantity || 0));
              await supabase.from('products').update({ stock: newStock }).eq('id', item.id);
            }
          }
        }
        
        setSuccessMsg('Order confirmed successfully (Direct DB)!');
        fetchOrders();
        fetchProducts();
        return;
      }

      if (response && !response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to confirm order');
      }

      setSuccessMsg('Order confirmed successfully!');
      fetchOrders();
      fetchProducts();
    } catch (error: any) {
      console.error('Error confirming order:', error);
      setErrorMsg('Error confirming order: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const generateReceipt = async (order: any) => {
    await generatePDFReceipt(order, order.customer_details?.name || 'Customer');
  };

  const handleResetData = async () => {
    try {
      setLoading(true);
      
      const { error: productsError } = await supabase.from('products').delete().neq('id', '0');
      if (productsError) throw productsError;
      
      const { error: ordersError } = await supabase.from('orders').delete().neq('id', '0');
      if (ordersError) throw ordersError;

      setSuccessMsg('All data has been reset successfully.');
      fetchProducts();
      fetchOrders();
      setShowResetConfirm(false);
    } catch (error: any) {
      setErrorMsg('Error resetting data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user || !isAdmin) {
    return <Navigate to="/" replace />;
  }

  const totalProducts = products.length;
  const totalStockValue = products.reduce((acc, p) => acc + (p.price * (p.stock || 0)), 0);
  const outOfStock = products.filter(p => (p.stock || 0) <= 0).length;
  const totalOrderValue = orders.reduce((acc, o) => acc + (o.total || 0), 0);

  const stats = [
    { label: 'Total Products', value: totalProducts.toString(), icon: Package, trend: 'All items' },
    { label: 'Total Stock Value', value: `৳${totalStockValue.toLocaleString('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: Coins, trend: 'In inventory' },
    { label: 'Out of Stock', value: outOfStock.toString(), icon: Activity, trend: 'Needs restock', action: () => { setActiveTab('products'); setFilter('outOfStock'); setSearchQuery(''); } },
    { label: 'Total Orders', value: `${orders.length} / ৳${totalOrderValue.toLocaleString('en-BD')}`, icon: Users, trend: 'All time' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-text-main tracking-tight">Admin Dashboard</h1>
          <p className="text-sm text-text-muted mt-1">Manage your store, products, and users.</p>
        </div>
        <div className="flex gap-2 bg-bg-card p-1 rounded-xl border border-border-subtle">
          {['dashboard', 'products', 'users', 'settings', 'tools'].map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setFilter('all'); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                activeTab === tab 
                  ? 'bg-primary text-bg-main shadow-lg shadow-primary/20' 
                  : 'text-text-muted hover:text-text-main hover:bg-bg-input'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'dashboard' && (
        <div className="space-y-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <div key={i} className="bg-bg-card p-6 rounded-2xl border border-border-subtle relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors"></div>
                <div className="relative z-10 flex justify-between items-start">
                  <div>
                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">{stat.label}</p>
                    <h3 className="text-2xl font-bold text-text-main">{stat.value}</h3>
                  </div>
                  <div className="bg-bg-input p-3 rounded-xl border border-border-subtle">
                    <stat.icon className="w-5 h-5 text-primary" />
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-md">{stat.trend}</span>
                  {stat.action && (
                    <button 
                      onClick={stat.action}
                      className="text-xs font-bold text-primary hover:text-primary-hover transition-colors"
                    >
                      View
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Recent Activity */}
          <div className="bg-bg-card rounded-2xl border border-border-subtle overflow-hidden">
            <div className="p-6 border-b border-border-subtle">
              <h3 className="text-lg font-bold text-text-main">Recent Orders</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-bg-input text-xs font-bold text-text-muted uppercase tracking-widest border-b border-border-subtle">
                    <th className="p-4 font-medium">Order ID</th>
                    <th className="p-4 font-medium">Customer</th>
                    <th className="p-4 font-medium">Product</th>
                    <th className="p-4 font-medium">Payment</th>
                    <th className="p-4 font-medium">Date</th>
                    <th className="p-4 font-medium">Amount</th>
                    <th className="p-4 font-medium">Status</th>
                    <th className="p-4 font-medium text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="text-sm text-text-main divide-y divide-border-subtle/50">
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-text-muted">
                        No recent orders found.
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr key={order.id} className="hover:bg-bg-input transition-colors">
                        <td className="p-4 font-mono text-xs">#{order.id.substring(0, 8)}</td>
                        <td className="p-4">
                          <div className="font-medium text-text-main">{order.customer_details?.name}</div>
                          <div className="text-xs text-text-muted">{order.customer_details?.email}</div>
                        </td>
                        <td className="p-4">
                          <div className="text-xs">
                            {order.items?.map((item: any, i: number) => (
                              <div key={i} className="mb-1">
                                {item.quantity}x {item.name}
                                <span className="block text-[10px] text-primary font-bold font-mono">ID: {item.productId || 'N/A'}</span>
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex flex-col gap-1">
                            <span className={`px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md w-fit ${
                              order.customer_details?.paymentMethod === 'Digital Payment' ? 'bg-blue-500/10 text-blue-500' : 'bg-green-500/10 text-green-500'
                            }`}>
                              {order.customer_details?.paymentMethod || 'Cash On Delivery'}
                            </span>
                            {order.customer_details?.digitalProvider && (
                              <div className="text-[10px] font-bold text-text-muted">
                                {order.customer_details.digitalProvider}
                              </div>
                            )}
                            {order.customer_details?.transactionId && (
                              <div className="text-[9px] font-mono bg-bg-input px-1 py-0.5 rounded border border-border-subtle w-fit">
                                {order.customer_details.transactionId}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="p-4 text-xs">{new Date(order.created_at).toLocaleDateString()}</td>
                        <td className="p-4 font-medium text-primary">৳{order.total?.toLocaleString('en-BD')}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md ${
                              order.status === 'processing' ? 'bg-primary/10 text-primary' : 'bg-amber-500/10 text-amber-500'
                            }`}>
                              {order.status === 'processing' ? 'Confirmed' : 'Pending'}
                            </span>
                            {order.status === 'pending' && (
                              <button 
                                onClick={() => confirmOrder(order)}
                                className="text-xs bg-primary text-bg-main px-2 py-1 rounded hover:bg-primary-hover transition-colors font-bold"
                              >
                                Confirm
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="p-4 text-right">
                          {order.customer_details?.address !== 'In-store' && (
                            <button 
                              onClick={() => generateReceipt(order)}
                              className="p-2 hover:bg-bg-input rounded-lg text-text-muted hover:text-primary transition-colors"
                              title="Download Receipt"
                            >
                              <FileText className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="bg-bg-card rounded-2xl border border-border-subtle overflow-hidden">
          <div className="p-6 border-b border-border-subtle flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input 
                  type="text" 
                  placeholder="Search by name or ID..." 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full bg-bg-input border border-border-subtle rounded-xl pl-10 pr-4 py-2 text-sm focus:ring-1 focus:ring-primary outline-none text-text-main"
                />
              </div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-bg-input border border-border-subtle rounded-xl px-4 py-2 text-sm focus:ring-1 focus:ring-primary outline-none text-text-main"
              >
                <option value="All">All Categories</option>
                {Array.from(new Set(products.map(p => p.category))).sort().map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as 'all' | 'inStock' | 'outOfStock')}
                className="bg-bg-input border border-border-subtle rounded-xl px-4 py-2 text-sm focus:ring-1 focus:ring-primary outline-none text-text-main"
              >
                <option value="all">All Stock</option>
                <option value="inStock">In Stock</option>
                <option value="outOfStock">Out of Stock</option>
              </select>
            </div>
            <button 
              onClick={() => {
                setEditingId(null);
                setNewProduct({ name: '', description: '', price: '', category: '', image: '', features: '', stock: '', productId: '' });
                setImageFile(null);
                setShowAddModal(true);
              }}
              className="flex items-center gap-2 bg-primary text-bg-main px-4 py-2 rounded-xl text-sm font-bold hover:bg-primary-hover transition-colors w-full sm:w-auto justify-center"
            >
              <Plus className="w-4 h-4" />
              Add Product
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-bg-input text-xs font-bold text-text-muted uppercase tracking-widest border-b border-border-subtle">
                  <th className="p-4 font-medium">Product ID</th>
                  <th className="p-4 font-medium">Product</th>
                  <th className="p-4 font-medium">Category</th>
                  <th className="p-4 font-medium">Price</th>
                  <th className="p-4 font-medium">Stock</th>
                  <th className="p-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm text-text-main divide-y divide-border-subtle/50">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center">
                      <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
                    </td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-text-muted">
                      No products found. Click "Add Product" to create one.
                    </td>
                  </tr>
                ) : products.filter(p => {
                    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                          (p.productId && p.productId.toLowerCase().includes(searchQuery.toLowerCase()));
                    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
                    
                    if (filter === 'outOfStock') {
                      return p.stock <= 0 && matchesSearch && matchesCategory;
                    }
                    if (filter === 'inStock') {
                      return p.stock > 0 && matchesSearch && matchesCategory;
                    }
                    return matchesSearch && matchesCategory;
                  }).length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-text-muted">
                      No products match your search.
                    </td>
                  </tr>
                ) : products.filter(p => {
                    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                          (p.productId && p.productId.toLowerCase().includes(searchQuery.toLowerCase()));
                    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
                    
                    if (filter === 'outOfStock') {
                      return p.stock <= 0 && matchesSearch && matchesCategory;
                    }
                    if (filter === 'inStock') {
                      return p.stock > 0 && matchesSearch && matchesCategory;
                    }
                    return matchesSearch && matchesCategory;
                  }).map((product) => (
                  <tr key={product.id} className="hover:bg-bg-input transition-colors">
                    <td className="p-4 font-mono text-xs text-primary font-bold">{product.productId || 'N/A'}</td>
                    <td className="p-4 flex items-center gap-3">
                      <img src={product.image} alt={product.name} className="w-10 h-auto rounded-lg border border-border-subtle" referrerPolicy="no-referrer" />
                      <span className="font-medium truncate max-w-[200px]">{product.name}</span>
                    </td>
                    <td className="p-4 text-text-muted">{product.category}</td>
                    <td className="p-4 font-medium">৳{product.price.toLocaleString('en-BD')}</td>
                    <td className="p-4">
                      {product.stock > 0 ? (
                        <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md bg-primary/10 text-primary">
                          {product.stock} In Stock
                        </span>
                      ) : (
                        <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md bg-red-500/10 text-red-500">
                          Out of Stock
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => {
                            setEditingId(product.id);
                            setNewProduct({
                              name: product.name,
                              description: product.description,
                              price: product.price.toString(),
                              stock: product.stock?.toString() || '0',
                              category: product.category,
                              image: product.image,
                              features: product.features ? product.features.join(', ') : '',
                              productId: product.productId || ''
                            });
                            setImageFile(null);
                            setShowAddModal(true);
                          }}
                          className="p-2 hover:bg-bg-input rounded-lg text-text-muted hover:text-text-main transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => setProductToDelete(product.id)}
                          className="p-2 hover:bg-red-500/10 rounded-lg text-text-muted hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Error Toast */}
      {errorMsg && (
        <div className="fixed bottom-4 right-4 z-50 bg-red-500 text-white px-6 py-3 rounded-xl shadow-lg shadow-red-500/20 flex items-center gap-3">
          <span className="text-sm font-bold">{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="hover:text-red-200">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Success Toast */}
      {successMsg && (
        <div className="fixed bottom-4 right-4 z-50 bg-primary text-bg-main px-6 py-3 rounded-xl shadow-lg shadow-primary/20 flex items-center gap-3">
          <span className="text-sm font-bold">{successMsg}</span>
          <button onClick={() => setSuccessMsg(null)} className="hover:text-bg-main/80">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-main/80 backdrop-blur-sm">
          <div className="bg-bg-card border border-border-subtle rounded-2xl w-full max-w-sm p-6 text-center">
            <h3 className="text-xl font-bold text-text-main mb-2">Confirm Delete</h3>
            <p className="text-text-muted mb-6 text-sm">Are you sure you want to delete this product? This action cannot be undone.</p>
            <div className="flex gap-4">
              <button 
                onClick={() => setProductToDelete(null)} 
                className="flex-1 py-3 rounded-xl font-bold text-text-main bg-bg-input hover:bg-bg-input/80 transition-colors border border-border-subtle"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete} 
                className="flex-1 py-3 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Data Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-main/80 backdrop-blur-sm">
          <div className="bg-bg-card border border-border-subtle rounded-2xl w-full max-w-md p-8 text-center">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trash2 className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-2xl font-bold text-text-main mb-2">Reset All Data?</h3>
            <p className="text-text-muted mb-8 text-sm leading-relaxed">
              This will permanently delete all <span className="text-red-500 font-bold">Products</span> and <span className="text-red-500 font-bold">Orders</span> from your database. This action cannot be undone. All website features will remain intact.
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => setShowResetConfirm(false)} 
                className="flex-1 py-3 rounded-xl font-bold text-text-main bg-bg-input hover:bg-bg-input/80 transition-colors border border-border-subtle"
              >
                Cancel
              </button>
              <button 
                onClick={handleResetData} 
                disabled={loading}
                className="flex-1 py-3 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                {loading ? 'Resetting...' : 'Yes, Reset All'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-main/80 backdrop-blur-sm">
          <div className="bg-bg-card border border-border-subtle rounded-2xl w-full max-w-md overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-border-subtle sticky top-0 bg-bg-card z-10">
              <h3 className="text-xl font-bold text-text-main">{editingId ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={() => setShowAddModal(false)} className="text-text-muted hover:text-text-main">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddProduct} className="p-6 space-y-4">
              <div>
                <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Product ID</label>
                <input required type="text" value={newProduct.productId} onChange={e => setNewProduct({...newProduct, productId: e.target.value})} className="w-full mt-1 bg-bg-input border border-border-subtle rounded-xl px-4 py-2 text-sm text-text-main focus:ring-1 focus:ring-primary outline-none" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Name</label>
                <input required type="text" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} className="w-full mt-1 bg-bg-input border border-border-subtle rounded-xl px-4 py-2 text-sm text-text-main focus:ring-1 focus:ring-primary outline-none" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Description</label>
                <textarea required value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} className="w-full mt-1 bg-bg-input border border-border-subtle rounded-xl px-4 py-2 text-sm text-text-main focus:ring-1 focus:ring-primary outline-none" rows={3}></textarea>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Price (৳)</label>
                  <input required type="number" step="0.01" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} className="w-full mt-1 bg-bg-input border border-border-subtle rounded-xl px-4 py-2 text-sm text-text-main focus:ring-1 focus:ring-primary outline-none" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Stock</label>
                  <input required type="number" min="0" value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: e.target.value})} className="w-full mt-1 bg-bg-input border border-border-subtle rounded-xl px-4 py-2 text-sm text-text-main focus:ring-1 focus:ring-primary outline-none" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Category</label>
                  <input 
                    required 
                    type="text" 
                    list="categories"
                    value={newProduct.category} 
                    onChange={e => setNewProduct({...newProduct, category: e.target.value})} 
                    className="w-full mt-1 bg-bg-input border border-border-subtle rounded-xl px-4 py-2 text-sm text-text-main focus:ring-1 focus:ring-primary outline-none" 
                  />
                  <datalist id="categories">
                    <option value="Mobile Accessories" />
                    <option value="Gadgets" />
                    <option value="Computer Accessories" />
                    <option value="Audio & Sound" />
                    <option value="Power & Charging" />
                    <option value="Gaming Accessories" />
                    <option value="Camera & Content Creation" />
                    <option value="Smart Devices" />
                    <option value="Storage Devices" />
                    <option value="Networking" />
                    <option value="New Arrivals" />
                    <option value="Best Selling" />
                    <option value="Offers & Deals" />
                  </datalist>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Product Image</label>
                <div className="mt-1 flex flex-col gap-2">
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={e => setImageFile(e.target.files?.[0] || null)} 
                    className="w-full bg-bg-input border border-border-subtle rounded-xl px-4 py-2 text-sm text-text-main focus:ring-1 focus:ring-primary outline-none file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-primary/10 file:text-primary hover:file:bg-primary/20" 
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-text-muted">OR</span>
                  </div>
                  <input 
                    type="url" 
                    value={newProduct.image} 
                    onChange={e => setNewProduct({...newProduct, image: e.target.value})} 
                    placeholder="Image URL (https://...)" 
                    className="w-full bg-bg-input border border-border-subtle rounded-xl px-4 py-2 text-sm text-text-main focus:ring-1 focus:ring-primary outline-none" 
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Features (Comma separated)</label>
                <input type="text" value={newProduct.features} onChange={e => setNewProduct({...newProduct, features: e.target.value})} placeholder="Feature 1, Feature 2..." className="w-full mt-1 bg-bg-input border border-border-subtle rounded-xl px-4 py-2 text-sm text-text-main focus:ring-1 focus:ring-primary outline-none" />
              </div>
              <div className="pt-4">
                <button disabled={uploading} type="submit" className="w-full bg-primary text-bg-main py-3 rounded-xl text-sm font-bold hover:bg-primary-hover transition-colors disabled:opacity-50">
                  {uploading ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="bg-bg-card p-12 rounded-2xl border border-border-subtle text-center">
          <Users className="w-12 h-12 text-text-muted/30 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-text-main mb-2">Coming Soon</h3>
          <p className="text-text-muted text-sm max-w-md mx-auto">
            User management interface is currently under development.
          </p>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-6">
          <div className="bg-bg-card p-8 rounded-2xl border border-border-subtle">
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-red-500/10 p-3 rounded-xl">
                <Trash2 className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-text-main">Danger Zone</h3>
                <p className="text-sm text-text-muted">Critical actions that affect your entire store.</p>
              </div>
            </div>
            
            <div className="p-6 bg-bg-input rounded-xl border border-border-subtle flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="text-center md:text-left">
                <h4 className="font-bold text-text-main">Reset All Store Data</h4>
                <p className="text-xs text-text-muted mt-1">Delete all products and orders. Website features will remain intact.</p>
              </div>
              <button 
                onClick={() => setShowResetConfirm(true)}
                className="bg-red-500 text-white px-8 py-3 rounded-xl text-sm font-bold hover:bg-red-600 transition-all shadow-lg shadow-red-500/20 whitespace-nowrap"
              >
                Reset Data
              </button>
            </div>
          </div>

          <div className="bg-bg-card p-12 rounded-2xl border border-border-subtle text-center">
            <Activity className="w-12 h-12 text-text-muted/30 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-text-main mb-2">More Settings Coming Soon</h3>
            <p className="text-text-muted text-sm max-w-md mx-auto">
              Additional configuration options will be available here in future updates.
            </p>
          </div>
        </div>
      )}

      {activeTab === 'tools' && (
        <div className="bg-bg-card p-8 rounded-2xl border border-border-subtle">
          <h3 className="text-xl font-bold text-text-main mb-6">Manual Receipt Generator</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <input type="text" placeholder="Customer Name" id="r-name" className="bg-bg-input border border-border-subtle rounded-xl px-4 py-2 text-sm text-text-main" />
            <input type="text" placeholder="Customer Phone (Optional)" id="r-phone" className="bg-bg-input border border-border-subtle rounded-xl px-4 py-2 text-sm text-text-main" />
            <input type="text" placeholder="Warranty (Optional)" id="r-warranty" className="bg-bg-input border border-border-subtle rounded-xl px-4 py-2 text-sm text-text-main" />
            <div className="flex gap-2">
              <input type="number" placeholder={discountType === 'amount' ? "Discount (৳)" : "Discount (%)"} id="r-discount" className="flex-1 bg-bg-input border border-border-subtle rounded-xl px-4 py-2 text-sm text-text-main" />
              <button 
                onClick={() => setDiscountType(discountType === 'amount' ? 'percent' : 'amount')}
                className="px-3 rounded-xl border border-border-subtle text-xs font-bold hover:bg-bg-input transition-colors"
              >
                {discountType === 'amount' ? '৳' : '%'}
              </button>
            </div>
            <input type="number" placeholder="Paid (৳)" id="r-paid" className="bg-bg-input border border-border-subtle rounded-xl px-4 py-2 text-sm text-text-main" />
            
            <div className="flex flex-col gap-2">
              <select 
                id="r-payment" 
                value={toolPaymentMethod}
                onChange={(e) => setToolPaymentMethod(e.target.value)}
                className="bg-bg-input border border-border-subtle rounded-xl px-4 py-2 text-sm text-text-main"
              >
                <option value="Cash Manual">Cash Manual</option>
                <option value="Digital Payment">Digital Payment</option>
              </select>

              {toolPaymentMethod === 'Digital Payment' && (
                <select 
                  id="r-digital-provider" 
                  value={toolDigitalProvider}
                  onChange={(e) => setToolDigitalProvider(e.target.value)}
                  className="bg-bg-input border border-border-subtle rounded-xl px-4 py-2 text-sm text-text-main"
                >
                  <option value="bKash">bKash</option>
                  <option value="Nagad">Nagad</option>
                  <option value="Rocket">Rocket</option>
                  <option value="Upay">Upay</option>
                </select>
              )}
            </div>
            
            <div className="flex gap-2 col-span-2">
              <input 
                type="text" 
                placeholder="Search product..." 
                value={toolSearchQuery}
                onChange={e => setToolSearchQuery(e.target.value)}
                className="flex-1 bg-bg-input border border-border-subtle rounded-xl px-4 py-2 text-sm text-text-main"
              />
              <select
                value={toolCategoryFilter}
                onChange={(e) => setToolCategoryFilter(e.target.value)}
                className="bg-bg-input border border-border-subtle rounded-xl px-4 py-2 text-sm text-text-main"
              >
                <option value="All">All Categories</option>
                {Array.from(new Set(products.map(p => p.category))).sort().map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-6 max-h-60 overflow-y-auto border border-border-subtle rounded-xl p-2">
            {products
              .filter(p => (toolCategoryFilter === 'All' || p.category === toolCategoryFilter) && 
                           (p.name.toLowerCase().includes(toolSearchQuery.toLowerCase()) || (p.productId && p.productId.toLowerCase().includes(toolSearchQuery.toLowerCase()))))
              .map(p => {
                const isSelected = selectedToolProducts.some(item => item.product.id === p.id);
                const isOutOfStock = !p.stock || p.stock <= 0;
                return (
                  <div 
                    key={p.id} 
                    onClick={() => {
                      if (isOutOfStock) return;
                      if (isSelected) {
                        setSelectedToolProducts(prev => prev.filter(item => item.product.id !== p.id));
                      } else {
                        setSelectedToolProducts(prev => [...prev, { product: p, quantity: 1 }]);
                      }
                    }}
                    className={`p-2 rounded-lg flex items-center gap-3 ${isOutOfStock ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${isSelected ? 'bg-primary/10' : 'hover:bg-bg-input'}`}
                  >
                    <img src={p.image} alt={p.name} className="w-10 h-auto rounded-lg" />
                    <div className="flex-1">
                      <p className="text-sm font-bold text-text-main">{p.name}</p>
                      <p className="text-xs text-text-muted">ID: {p.productId} | ৳{p.price}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-xs font-bold ${isOutOfStock ? 'text-red-500' : 'text-green-500'}`}>
                        {isOutOfStock ? 'Out of Stock' : `Stock: ${p.stock}`}
                      </p>
                    </div>
                  </div>
                );
              })}
          </div>

          {selectedToolProducts.length > 0 && (
            <div className="mb-6 space-y-2">
              {selectedToolProducts.map((item, index) => (
                <div key={index} className="bg-bg-input p-4 rounded-xl border border-border-subtle flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img src={item.product.image} alt={item.product.name} className="w-12 h-auto rounded-xl" />
                    <div>
                      <h4 className="font-bold text-text-main text-sm">{item.product.name}</h4>
                      <p className="text-xs text-text-muted">{item.product.category}</p>
                      <p className="text-sm font-bold text-primary">৳{item.product.price.toLocaleString('en-BD')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 bg-bg-card rounded-lg p-1 border border-border-subtle">
                    <button 
                      onClick={() => {
                        const newProducts = [...selectedToolProducts];
                        newProducts[index].quantity = Math.max(1, newProducts[index].quantity - 1);
                        setSelectedToolProducts(newProducts);
                      }} 
                      className="p-1 hover:bg-bg-input rounded-lg"
                    >-</button>
                    <span className="w-6 text-center font-bold text-sm">{item.quantity}</span>
                    <button 
                      onClick={() => {
                        const newProducts = [...selectedToolProducts];
                        // Prevent adding more than available stock
                        if (newProducts[index].quantity < (item.product.stock || 0)) {
                          newProducts[index].quantity += 1;
                          setSelectedToolProducts(newProducts);
                        } else {
                          alert(`Only ${item.product.stock} items available in stock`);
                        }
                      }} 
                      className="p-1 hover:bg-bg-input rounded-lg"
                    >+</button>
                  </div>
                  <button 
                    onClick={() => {
                      setSelectedToolProducts(prev => prev.filter((_, i) => i !== index));
                    }} 
                    className="text-red-500 hover:text-red-600 p-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <button 
            onClick={async () => {
              const name = (document.getElementById('r-name') as HTMLInputElement).value;
              const phone = (document.getElementById('r-phone') as HTMLInputElement).value;
              const billNo = 'B' + Math.floor(100 + Math.random() * 900);
              const warranty = (document.getElementById('r-warranty') as HTMLInputElement).value || 'N/A';
              const discountValue = parseFloat((document.getElementById('r-discount') as HTMLInputElement).value) || 0;
              const paid = parseFloat((document.getElementById('r-paid') as HTMLInputElement).value) || 0;
              const paymentMethod = toolPaymentMethod;
              const digitalProvider = toolPaymentMethod === 'Digital Payment' ? toolDigitalProvider : null;
              
              if (selectedToolProducts.length === 0) return alert('Please select at least one product');
              
              const subtotal = selectedToolProducts.reduce((acc, item) => acc + (Number(item.product.price) * item.quantity), 0);
              const discount = discountType === 'percent' ? (subtotal * discountValue) / 100 : discountValue;
              const grandTotal = subtotal - discount;
              const balance = paid - grandTotal;
              
              const now = new Date();
              const dateStr = now.toLocaleDateString();
              const timeStr = now.toLocaleTimeString();
              
              // 1. Deduct Stock
              try {
                for (const item of selectedToolProducts) {
                  const { error: deductError } = await supabase
                    .from('products')
                    .update({ stock: Math.max(0, (item.product.stock || 0) - item.quantity) })
                    .eq('id', item.product.id);
                  
                  if (deductError) throw deductError;
                }

                // 2. Record Order in database
                const { error: orderError } = await supabase.from('orders').insert([{
                  customer_details: {
                    name: name || 'Manual Customer',
                    phone: phone || 'N/A',
                    paymentMethod: paymentMethod,
                    digitalProvider: digitalProvider,
                    address: 'In-store'
                  },
                  items: selectedToolProducts.map(item => ({
                    id: item.product.id,
                    productId: item.product.productId,
                    name: item.product.name,
                    price: item.product.price,
                    quantity: item.quantity,
                    warranty: warranty
                  })),
                  total: grandTotal,
                  total_amount: grandTotal,
                  status: 'processing' // Already confirmed since it's manual
                }]);

                if (orderError) console.error("Failed to record manual order:", orderError);

                setSuccessMsg(`Stock updated and receipt generated for ${selectedToolProducts.length} items`);
                fetchProducts();
                fetchOrders();

                // Clear inputs
                const nameInput = document.getElementById('r-name') as HTMLInputElement;
                const phoneInput = document.getElementById('r-phone') as HTMLInputElement;
                const warrantyInput = document.getElementById('r-warranty') as HTMLInputElement;
                const discountInput = document.getElementById('r-discount') as HTMLInputElement;
                const paidInput = document.getElementById('r-paid') as HTMLInputElement;
                if (nameInput) nameInput.value = '';
                if (phoneInput) phoneInput.value = '';
                if (warrantyInput) warrantyInput.value = '';
                if (discountInput) discountInput.value = '';
                if (paidInput) paidInput.value = '';
                setSelectedToolProducts([]);
              } catch (error: any) {
                setErrorMsg('Error processing bill: ' + error.message);
                return; // Don't generate receipt if stock deduction fails
              }

              const manualOrder = {
                id: billNo,
                created_at: new Date().toISOString(),
                customer_details: {
                  name: name,
                  phone: phone,
                  paymentMethod: paymentMethod,
                  digitalProvider: digitalProvider,
                  address: 'In-store'
                },
                items: selectedToolProducts.map(item => ({
                  productId: item.product.productId,
                  name: item.product.name,
                  quantity: item.quantity,
                  price: item.product.price,
                  warranty: warranty
                })),
                subtotal: subtotal,
                discount: discount,
                total: grandTotal,
                paid: paid
              };
              generatePDFReceipt(manualOrder, name || 'Customer');
            }}
            className="bg-primary text-bg-main px-6 py-2 rounded-xl text-sm font-bold hover:bg-primary-hover transition-colors"
          >
            Generate PDF Receipt
          </button>
        </div>
      )}
    </div>
  );
};

export default Admin;
