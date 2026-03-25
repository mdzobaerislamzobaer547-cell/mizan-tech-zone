import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, CreditCard, X, CheckCircle, LogIn } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Cart = () => {
  const { cart, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [showCheckout, setShowCheckout] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Auto-open checkout if query param is present
  useEffect(() => {
    if (searchParams.get('checkout') === 'true' && cartCount > 0) {
      if (!user) {
        navigate('/login', { state: { from: location } });
      } else {
        setShowCheckout(true);
      }
    }
  }, [searchParams, cartCount, user, navigate, location]);
  const [customer, setCustomer] = useState({
    name: user?.user_metadata?.full_name || '',
    email: user?.email || '',
    phone: user?.user_metadata?.phone || '',
    address: user?.user_metadata?.address || '',
    paymentMethod: 'Cash On Delivery',
    digitalProvider: '',
    transactionId: ''
  });

  // Update customer details if user metadata changes
  React.useEffect(() => {
    if (user) {
      setCustomer(prev => ({
        ...prev,
        name: prev.name || user.user_metadata?.full_name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.user_metadata?.phone || '',
        address: prev.address || user.user_metadata?.address || '',
        paymentMethod: prev.paymentMethod || 'Cash On Delivery',
        digitalProvider: prev.digitalProvider || '',
        transactionId: prev.transactionId || ''
      }));
    }
  }, [user]);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const orderPayload = {
        user_id: user?.id || null,
        customer_details: customer,
        items: cart,
        total: cartTotal,
        total_amount: cartTotal
      };

      let response;
      let apiFailed = false;

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout for API

        response = await fetch('/api/checkout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          signal: controller.signal,
          body: JSON.stringify(orderPayload),
        });

        clearTimeout(timeoutId);

        if (response.status === 404) {
          apiFailed = true;
        }
      } catch (e) {
        console.warn("API call failed or not found, falling back to direct Supabase call:", e);
        apiFailed = true;
      }

      if (apiFailed) {
        // Fallback: Direct Supabase insert for static deployments (Netlify/Vercel)
        const { data: orderData, error: orderError } = await supabase
          .from('orders')
          .insert([orderPayload])
          .select()
          .single();
        
        if (orderError) throw orderError;
        
        setOrderSuccess(true);
        clearCart();
        return;
      }

      if (response && !response.ok) {
        const responseText = await response.text();
        let responseData;
        try {
          responseData = JSON.parse(responseText);
        } catch (e) {
          throw new Error(`Server error: ${response.status}`);
        }
        throw new Error(responseData.error || 'Failed to place order');
      }

      if (response) {
        const responseData = await response.json();
        if (responseData.emailStatus === "Failed") {
          console.error("Email failed:", responseData.emailErrorMsg);
        }
        setOrderSuccess(true);
        clearCart();
      }
    } catch (error: any) {
      console.error("Checkout error:", error);
      setErrorMsg(error.message || "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <div className="bg-primary/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 border border-primary/20">
          <CheckCircle className="w-10 h-10 text-primary" />
        </div>
        <h2 className="text-3xl font-bold text-text-main mb-4">Order Placed Successfully!</h2>
        <p className="text-text-muted mb-8 max-w-md mx-auto">
          Thank you for your purchase. We've sent an order confirmation to the store administrator.
        </p>
        <Link to="/shop" className="bg-primary text-bg-main px-8 py-4 rounded-xl font-bold hover:bg-primary-hover transition-all inline-block">
          Continue Shopping
        </Link>
      </div>
    );
  }

  if (cartCount === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <div className="bg-bg-card w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-border-subtle">
          <ShoppingBag className="w-8 h-8 text-text-muted/30" />
        </div>
        <h2 className="text-2xl font-bold text-text-main mb-2">Your cart is empty</h2>
        <p className="text-text-muted mb-8 max-w-sm mx-auto text-sm">Explore our collection to find the perfect gear.</p>
        <Link to="/shop" className="bg-primary text-bg-main px-6 py-3 rounded-xl text-sm font-bold hover:bg-primary-hover transition-all inline-block">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-text-main mb-8 tracking-tight">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {cart.map(item => (
              <motion.div 
                key={item.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex items-center gap-4 p-4 bg-bg-card rounded-2xl border border-border-subtle"
              >
                <div className="w-20 rounded-xl overflow-hidden bg-bg-input flex-shrink-0">
                  <img src={item.image} alt={item.name} className="w-full h-auto" referrerPolicy="no-referrer" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-text-main text-sm truncate mb-0.5">{item.name}</h3>
                  <p className="text-[10px] text-text-muted uppercase tracking-widest font-bold mb-2">{item.category}</p>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center bg-bg-input rounded-lg border border-border-subtle p-0.5">
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-1 hover:bg-bg-card hover:shadow-sm rounded-md transition-all text-text-main"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center text-xs font-bold text-text-main">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                        className={`p-1 rounded-md transition-all ${item.quantity >= item.stock ? 'text-text-muted cursor-not-allowed' : 'text-text-main hover:bg-bg-card hover:shadow-sm'}`}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="text-text-muted hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-sm font-bold text-text-main">৳{(item.price * item.quantity).toLocaleString('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                  <p className="text-[10px] text-text-muted">৳{item.price.toLocaleString('en-BD')}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-bg-card border border-border-subtle text-text-main p-6 rounded-2xl sticky top-24">
            <h2 className="text-lg font-bold mb-6">Summary</h2>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-text-muted text-xs">
                <span>Subtotal ({cartCount} items)</span>
                <span>৳{cartTotal.toLocaleString('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="pt-3 border-t border-border-subtle flex justify-between items-center">
                <span className="font-bold text-sm">Total</span>
                <span className="font-bold text-xl text-primary">৳{cartTotal.toLocaleString('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            </div>

            <button 
              onClick={() => {
                if (!user) {
                  navigate('/login', { state: { from: location } });
                  return;
                }
                setShowCheckout(true);
              }}
              className="w-full bg-primary text-bg-main py-3 rounded-xl text-sm font-bold hover:bg-primary-hover transition-all flex items-center justify-center gap-2"
            >
              {user ? (
                <>
                  Checkout
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  Login to Checkout
                  <LogIn className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-main/80 backdrop-blur-sm">
          <div className="bg-bg-card border border-border-subtle rounded-2xl w-full max-w-md overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-border-subtle sticky top-0 bg-bg-card z-10">
              <h3 className="text-xl font-bold text-text-main">Checkout Details</h3>
              <button onClick={() => setShowCheckout(false)} className="text-text-muted hover:text-text-main">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {errorMsg && (
              <div className="m-6 mb-0 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-sm font-medium">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCheckout} className="p-6 space-y-4">
              <div>
                <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Full Name</label>
                <input required type="text" value={customer.name} onChange={e => setCustomer({...customer, name: e.target.value})} className="w-full mt-1 bg-bg-input border border-border-subtle rounded-xl px-4 py-3 text-sm text-text-main focus:ring-1 focus:ring-primary outline-none" placeholder="John Doe" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Email Address</label>
                <input required type="email" value={customer.email} onChange={e => setCustomer({...customer, email: e.target.value})} className="w-full mt-1 bg-bg-input border border-border-subtle rounded-xl px-4 py-3 text-sm text-text-main focus:ring-1 focus:ring-primary outline-none" placeholder="john@example.com" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Phone Number</label>
                <input required type="tel" value={customer.phone} onChange={e => setCustomer({...customer, phone: e.target.value})} className="w-full mt-1 bg-bg-input border border-border-subtle rounded-xl px-4 py-3 text-sm text-text-main focus:ring-1 focus:ring-primary outline-none" placeholder="+880 1..." />
              </div>
              <div>
                <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Shipping Address</label>
                <textarea required value={customer.address} onChange={e => setCustomer({...customer, address: e.target.value})} className="w-full mt-1 bg-bg-input border border-border-subtle rounded-xl px-4 py-3 text-sm text-text-main focus:ring-1 focus:ring-primary outline-none" rows={3} placeholder="Full delivery address..."></textarea>
              </div>

              <div>
                <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Payment Method</label>
                <div className="grid grid-cols-2 gap-3 mt-1">
                  <button 
                    type="button"
                    onClick={() => setCustomer({...customer, paymentMethod: 'Cash On Delivery', digitalProvider: '', transactionId: ''})}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold transition-all ${customer.paymentMethod === 'Cash On Delivery' ? 'bg-primary/10 border-primary text-primary' : 'bg-bg-input border-border-subtle text-text-muted hover:border-primary/30'}`}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Cash On Delivery
                  </button>
                  <button 
                    type="button"
                    onClick={() => setCustomer({...customer, paymentMethod: 'Digital Payment', digitalProvider: 'Bkash'})}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold transition-all ${customer.paymentMethod === 'Digital Payment' ? 'bg-primary/10 border-primary text-primary' : 'bg-bg-input border-border-subtle text-text-muted hover:border-primary/30'}`}
                  >
                    <CreditCard className="w-4 h-4" />
                    Digital Payment
                  </button>
                </div>
              </div>

              {customer.paymentMethod === 'Digital Payment' && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-4"
                >
                  <div>
                    <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Select Provider</label>
                    <div className="grid grid-cols-1 gap-2 mt-1">
                      {[
                        { id: 'Bkash', color: 'bg-[#D12053]', icon: 'https://www.logo.wine/a/logo/BKash/BKash-Logo.wine.svg' }
                      ].map((provider) => (
                        <button
                          key={provider.id}
                          type="button"
                          onClick={() => setCustomer({...customer, digitalProvider: provider.id})}
                          className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${customer.digitalProvider === provider.id ? 'border-primary bg-primary/5' : 'border-border-subtle bg-bg-input'}`}
                        >
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center overflow-hidden bg-white p-1`}>
                             <img src={provider.icon} alt={provider.id} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                          </div>
                          <span className="text-sm font-bold">{provider.id}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {customer.digitalProvider && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Transaction ID</label>
                      <input 
                        required 
                        type="text" 
                        value={customer.transactionId} 
                        onChange={e => setCustomer({...customer, transactionId: e.target.value})} 
                        className="w-full mt-1 bg-bg-input border border-border-subtle rounded-xl px-4 py-3 text-sm text-text-main focus:ring-1 focus:ring-primary outline-none" 
                        placeholder="Enter Transaction ID" 
                      />
                      <p className="text-[10px] text-text-muted mt-2 leading-relaxed">
                        Please <span className="text-primary font-bold">Cash Out</span> to: <span className="text-text-main font-bold select-all">01304667799</span>
                        <br />
                        <span className="text-[9px] italic">Enter the Transaction ID (TrxID) after payment.</span>
                      </p>
                    </motion.div>
                  )}
                </motion.div>
              )}
              
              <div className="pt-4 mt-6 border-t border-border-subtle">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-text-muted text-sm">Total to pay</span>
                  <span className="text-xl font-bold text-primary">৳{cartTotal.toLocaleString('en-BD')}</span>
                </div>
                <button disabled={isSubmitting} type="submit" className="w-full bg-primary text-bg-main py-4 rounded-xl font-bold hover:bg-primary-hover transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-bg-main border-t-transparent rounded-full animate-spin"></div>
                      Processing...
                    </>
                  ) : (
                    <>Place Order</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
