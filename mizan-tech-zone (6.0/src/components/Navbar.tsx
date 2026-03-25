import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Menu, X, Cpu, User, Sun, Moon } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion, AnimatePresence } from 'motion/react';

const Navbar = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const { cartCount } = useCart();
  const { user, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="sticky top-0 z-50 bg-bg-main/90 backdrop-blur-md border-b border-border-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-14 items-center">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 group">
              <Cpu className="w-5 h-5 text-primary" />
              <span className="text-base font-bold tracking-tight text-text-main">
                MIZAN TECH
              </span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-xs font-bold uppercase tracking-widest text-text-muted hover:text-primary transition-colors">Home</Link>
            <Link to="/shop" className="text-xs font-bold uppercase tracking-widest text-text-muted hover:text-primary transition-colors">Shop</Link>
            <Link to="/about" className="text-xs font-bold uppercase tracking-widest text-text-muted hover:text-primary transition-colors">About</Link>
            <Link to="/contact" className="text-xs font-bold uppercase tracking-widest text-text-muted hover:text-primary transition-colors">Contact</Link>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={toggleTheme}
              className="p-2 text-text-muted hover:text-primary transition-colors"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <Link to={user ? "/profile" : "/login"} className="p-2 text-text-muted hover:text-primary transition-colors">
              <User className="w-5 h-5" />
            </Link>
            <Link to="/cart" className="p-2 text-text-muted hover:text-primary transition-colors relative">
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-bg-main text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            <button 
              className="md:hidden p-2 text-text-muted hover:text-primary transition-colors"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-bg-card border-b border-border-subtle overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              <Link to="/" className="block px-3 py-2 text-base font-medium text-text-muted hover:text-primary" onClick={() => setIsOpen(false)}>Home</Link>
              <Link to="/shop" className="block px-3 py-2 text-base font-medium text-text-muted hover:text-primary" onClick={() => setIsOpen(false)}>Shop</Link>
              <Link to="/about" className="block px-3 py-2 text-base font-medium text-text-muted hover:text-primary" onClick={() => setIsOpen(false)}>About</Link>
              <Link to="/contact" className="block px-3 py-2 text-base font-medium text-text-muted hover:text-primary" onClick={() => setIsOpen(false)}>Contact</Link>
              <Link to={user ? "/profile" : "/login"} className="block px-3 py-2 text-base font-medium text-text-muted hover:text-primary" onClick={() => setIsOpen(false)}>
                {user ? 'Profile' : 'Login'}
              </Link>
              {isAdmin && (
                <Link to="/admin" className="block px-3 py-2 text-base font-medium text-primary hover:text-primary-hover" onClick={() => setIsOpen(false)}>Admin Panel</Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
