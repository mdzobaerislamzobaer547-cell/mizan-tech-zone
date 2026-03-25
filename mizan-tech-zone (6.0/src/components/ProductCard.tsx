import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, CreditCard } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Product } from '../types';
import { motion } from 'motion/react';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    if (product.stock > 0) {
      addToCart(product);
      navigate('/cart?checkout=true');
    }
  };

  return (
    <motion.div 
      whileHover={{ y: -2 }}
      className="group bg-bg-card rounded-xl border border-border-subtle overflow-hidden hover:border-primary/50 transition-all duration-300 flex flex-col h-full"
    >
      <Link to={`/product/${product.id}`} className="block relative overflow-hidden bg-bg-input">
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-auto group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
      </Link>
      
      <div className="p-4 flex flex-col flex-grow">
        <Link to={`/product/${product.id}`}>
          <h3 className="text-xs font-bold text-text-main mb-1 group-hover:text-primary transition-colors line-clamp-1">
            {product.name}
          </h3>
        </Link>
        
        <div className="flex items-center justify-between mt-auto pt-4">
          <div className="flex flex-col">
            <span className="text-sm font-bold text-text-main">৳{product.price.toLocaleString('en-BD')}</span>
            {product.stock > 0 ? (
              <span className="text-[10px] text-primary font-bold mt-1">{product.stock} in stock</span>
            ) : (
              <span className="text-[10px] text-red-500 font-bold mt-1">Out of stock</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={(e) => {
                e.preventDefault();
                if (product.stock > 0) {
                  addToCart(product);
                }
              }}
              disabled={product.stock <= 0}
              title="Add to Cart"
              className={`transition-colors ${product.stock > 0 ? 'text-text-muted hover:text-primary' : 'text-zinc-600 cursor-not-allowed'}`}
            >
              <ShoppingCart className="w-4 h-4" />
            </button>
            <button 
              onClick={handleBuyNow}
              disabled={product.stock <= 0}
              title="Buy Now"
              className={`transition-colors ${product.stock > 0 ? 'text-text-muted hover:text-primary' : 'text-zinc-600 cursor-not-allowed'}`}
            >
              <CreditCard className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
