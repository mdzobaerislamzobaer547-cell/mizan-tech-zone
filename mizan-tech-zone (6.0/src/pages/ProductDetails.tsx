import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase, withTimeout } from '../lib/supabase';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { Star, ShoppingCart, ArrowLeft, Check, Truck, ShieldCheck, RotateCcw, CreditCard } from 'lucide-react';
import { motion } from 'motion/react';

const ProductDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      try {
        const { data, error } = (await withTimeout(
          supabase.from('products').select('*').eq('id', id).single() as any
        )) as any;
        
        if (error) throw error;
        setProduct(data);
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleBuyNow = () => {
    if (product && product.stock > 0) {
      addToCart(product);
      navigate('/cart?checkout=true');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-32">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4 text-text-main">Product not found</h2>
        <Link to="/shop" className="text-primary font-bold">Back to Shop</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link to="/shop" className="inline-flex items-center gap-2 text-sm font-medium text-text-muted hover:text-primary mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Shop
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Image Gallery */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl overflow-hidden bg-bg-card border border-border-subtle"
        >
          <img 
            src={product.image} 
            alt={product.name} 
            className="w-full h-auto"
            referrerPolicy="no-referrer"
          />
        </motion.div>

        {/* Info */}
        <div className="flex flex-col">
          <div className="mb-8">
            <span className="text-xs font-bold text-primary uppercase tracking-widest mb-2 block">{product.category}</span>
            <div className="flex items-center gap-2 mb-2">
              <h1 className="text-4xl font-bold text-text-main">{product.name}</h1>
              {product.productId && (
                <span className="text-[10px] font-mono bg-primary/10 px-2 py-1 rounded border border-primary/20 text-primary font-bold">
                  ID: {product.productId}
                </span>
              )}
            </div>
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'fill-primary text-primary' : 'text-zinc-700'}`} />
                ))}
                <span className="text-sm font-bold text-text-main ml-1">{product.rating}</span>
              </div>
              <span className="text-sm text-zinc-600">|</span>
              <span className="text-sm text-text-muted font-medium">{product.reviews} customer reviews</span>
            </div>
            <p className="text-3xl font-bold text-text-main mb-2">৳{product.price.toLocaleString('en-BD')}</p>
            {product.stock > 0 ? (
              <span className="inline-block px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-lg bg-primary/10 text-primary">
                {product.stock} In Stock
              </span>
            ) : (
              <span className="inline-block px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-lg bg-red-500/10 text-red-500">
                Out of Stock
              </span>
            )}
          </div>

          <p className="text-text-muted leading-relaxed mb-8">
            {product.description}
          </p>

          <div className="space-y-4 mb-10">
            <h3 className="font-bold text-sm text-text-main uppercase tracking-wider">Key Features</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {product.features && product.features.map((feature, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-text-muted">
                  <div className="bg-primary/20 p-0.5 rounded-full">
                    <Check className="w-3 h-3 text-primary" />
                  </div>
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <button 
              onClick={() => {
                if (product.stock > 0) {
                  addToCart(product);
                }
              }}
              disabled={product.stock <= 0}
              className={`flex-1 px-8 py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 ${
                product.stock > 0 
                  ? 'bg-primary text-bg-main hover:bg-primary-hover' 
                  : 'bg-bg-input text-text-muted cursor-not-allowed'
              }`}
            >
              <ShoppingCart className="w-5 h-5" />
              {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
            </button>
            <button 
              onClick={handleBuyNow}
              disabled={product.stock <= 0}
              className={`flex-1 px-8 py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 ${
                product.stock > 0
                  ? 'bg-transparent text-text-main border border-border-subtle hover:bg-text-main/5'
                  : 'bg-transparent text-text-muted border border-border-subtle cursor-not-allowed'
              }`}
            >
              <CreditCard className="w-5 h-5" />
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
