import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { supabase, withTimeout } from '../lib/supabase';
import { Product } from '../types';
import ProductCard from '../components/ProductCard';
import { motion, AnimatePresence } from 'motion/react';
import { useTheme } from '../context/ThemeContext';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const { theme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data, error } = (await withTimeout(
          supabase.from('products').select('*').limit(4) as any
        )) as any;
        
        if (error) throw error;
        setFeaturedProducts(data || []);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleExplore = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsTransitioning(true);
    setTimeout(() => {
      navigate('/shop');
    }, 800); // Match animation duration
  };

  const heroImage = theme === 'dark' 
    ? "https://images.unsplash.com/photo-1555680202-c86f0e12f086?auto=format&fit=crop&w=1920&q=80"
    : "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1920&q=80";

  return (
    <div className="space-y-12 pb-12">
      <AnimatePresence>
        {isTransitioning && (
          <div className="fixed inset-0 z-[100] pointer-events-none">
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: '0%' }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 bg-primary"
            />
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: '0%' }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 bg-bg-card flex items-center justify-center"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="flex flex-col items-center gap-4"
              >
                <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-primary">Entering Shop</span>
              </motion.div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="relative h-[75vh] min-h-[500px] flex items-center justify-center overflow-hidden bg-bg-main">
        <div className="absolute inset-0">
          <AnimatePresence mode="wait">
            <motion.img 
              key={heroImage}
              src={heroImage} 
              alt="Professional Tech Workspace" 
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: theme === 'dark' ? 0.3 : 0.6, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </AnimatePresence>
        </div>
        <div className={`absolute inset-0 bg-gradient-to-b ${theme === 'dark' ? 'from-transparent via-bg-main/60 to-bg-main' : 'from-transparent via-bg-main/40 to-bg-main'}`}></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-center">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
            className="max-w-4xl mx-auto"
          >
            <motion.span 
              initial={{ opacity: 0, letterSpacing: "0.1em" }}
              animate={{ opacity: 1, letterSpacing: "0.4em" }}
              transition={{ duration: 1.5, delay: 0.5 }}
              className="text-[10px] md:text-xs text-primary font-black uppercase mb-6 block"
            >
              Smart Tech • Premium Quality • Better Life
            </motion.span>
            
            <h1 className="text-5xl md:text-8xl font-black text-text-main leading-none mb-10 tracking-tighter uppercase italic">
              Mizan Tech Zone
            </h1>
            
            <div className="flex flex-col sm:flex-row justify-center items-center gap-6">
              <button 
                onClick={handleExplore}
                className="group relative bg-primary text-bg-main px-12 py-4 rounded-full text-xs font-black hover:bg-primary-hover transition-all flex items-center gap-3 uppercase tracking-widest overflow-hidden"
              >
                <span className="relative z-10">Explore Collection</span>
                <ArrowRight className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform" />
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
              </button>
            </div>
          </motion.div>
        </div>
        
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-text-main">Featured Gear</h2>
          <Link to="/shop" className="text-text-muted font-bold text-xs flex items-center gap-1 hover:text-primary transition-all">
            View All <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-text-muted">
            No products available yet. Add some in the Admin panel!
          </div>
        )}
      </section>

      {/* Promo Banner */}
    </div>
  );
};

export default Home;
