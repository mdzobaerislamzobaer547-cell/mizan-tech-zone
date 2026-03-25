import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Product } from '../types';
import ProductCard from '../components/ProductCard';
import { Search, SlidersHorizontal } from 'lucide-react';

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const categoryParam = searchParams.get('category') || 'All';

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*');
        
        if (error) throw error;
        setProducts(data || []);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();

    // Subscribe to realtime changes
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'products' },
        (payload) => {
          setProducts(prev => prev.map(p => p.id === payload.new.id ? { ...p, ...payload.new } : p));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const predefinedCategories = [
    'All',
    'Mobile Accessories',
    'Gadgets',
    'Computer Accessories',
    'Audio & Sound',
    'Power & Charging',
    'Gaming Accessories',
    'Camera & Content Creation',
    'Smart Devices',
    'Storage Devices',
    'Networking',
    'New Arrivals',
    'Best Selling',
    'Offers & Deals'
  ];

  const categories = Array.from(new Set(['All', ...products.map(p => p.category), ...predefinedCategories]));

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (product.description && product.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
                         (product.productId && product.productId.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = categoryParam === 'All' || product.category === categoryParam;
    return matchesSearch && matchesCategory;
  });

  const handleCategoryChange = (category: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (category === 'All') {
      newParams.delete('category');
    } else {
      newParams.set('category', category);
    }
    setSearchParams(newParams);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-text-main">The Collection</h1>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted" />
            <input 
              type="text" 
              placeholder="Search by name or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 bg-bg-card border border-border-subtle rounded-lg text-xs text-text-main focus:ring-1 focus:ring-primary outline-none w-full sm:w-48 placeholder-text-muted/50"
            />
          </div>
          <select
            value={categoryParam}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="bg-bg-input border border-border-subtle rounded-lg px-3 py-2 text-xs text-text-main focus:ring-1 focus:ring-primary outline-none w-full sm:w-48"
          >
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-bg-card rounded-[2rem] border border-dashed border-border-subtle">
          <p className="text-text-muted font-medium">No products found matching your criteria.</p>
          <button 
            onClick={() => {setSearchQuery(''); handleCategoryChange('All');}}
            className="mt-4 text-primary font-bold text-sm hover:text-primary-hover transition-colors"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
};

export default Shop;
