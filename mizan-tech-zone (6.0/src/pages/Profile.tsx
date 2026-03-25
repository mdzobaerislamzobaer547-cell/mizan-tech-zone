import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate, useNavigate } from 'react-router-dom';
import { User, Mail, LogOut, Settings, Package, ShieldCheck, Clock, CheckCircle, Camera, Save, X, MapPin, Phone, Download } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { generateReceipt } from '../utils/receiptGenerator';

const Profile = () => {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'orders' | 'settings'>('orders');
  
  // Profile state from user_metadata
  const [isEditing, setIsEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: user?.user_metadata?.full_name || '',
    phone: user?.user_metadata?.phone || '',
    address: user?.user_metadata?.address || ''
  });
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
          
        if (error) throw error;
        setOrders(data || []);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
    
    // Update formData if user changes
    if (user?.user_metadata) {
      setFormData({
        full_name: user.user_metadata.full_name || '',
        phone: user.user_metadata.phone || '',
        address: user.user_metadata.address || ''
      });
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setLoading(true);
    setMessage(null);
    
    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: formData.full_name,
          phone: formData.phone,
          address: formData.address
        }
      });
        
      if (error) throw error;
      
      setIsEditing(false);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (error: any) {
      console.error('Error updating profile:', error);
      setMessage({ type: 'error', text: error.message || 'Failed to update profile.' });
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      setMessage(null);
      
      if (!e.target.files || e.target.files.length === 0) {
        throw new Error('You must select an image to upload.');
      }

      const file = e.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${user?.id}-${Date.now()}.${fileExt}`;
      const filePath = fileName; // Upload directly to bucket root

      // Upload image to storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, {
          upsert: true // Allow overwriting if needed
        });

      if (uploadError) {
        if (uploadError.message.includes('bucket not found')) {
          throw new Error('Storage bucket "avatars" not found. Please create a PUBLIC bucket named "avatars" in your Supabase dashboard.');
        }
        throw uploadError;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      // Update user metadata with new avatar URL
      const { error: updateError } = await supabase.auth.updateUser({
        data: { avatar_url: publicUrl }
      });

      if (updateError) throw updateError;

      setMessage({ type: 'success', text: 'Avatar updated successfully!' });
    } catch (error: any) {
      console.error('Error uploading avatar:', error);
      setMessage({ type: 'error', text: error.message || 'Error uploading avatar' });
    } finally {
      setUploading(false);
    }
  };

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-bg-card p-6 rounded-2xl border border-border-subtle text-center">
            <div className="relative inline-block">
              <div className="w-24 h-24 bg-bg-input rounded-full mx-auto flex items-center justify-center border border-border-subtle mb-4 overflow-hidden">
                {user.user_metadata?.avatar_url ? (
                  <img src={user.user_metadata.avatar_url} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <User className="w-10 h-10 text-primary" />
                )}
              </div>
              <label className="absolute bottom-4 right-0 bg-primary p-2 rounded-full cursor-pointer hover:bg-primary-hover transition-colors shadow-lg">
                <Camera className="w-4 h-4 text-bg-main" />
                <input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} disabled={uploading} />
              </label>
            </div>
            
            {uploading && <p className="text-[10px] text-primary animate-pulse mb-2">Uploading...</p>}
            
            <h2 className="text-lg font-bold text-text-main truncate px-2">
              {user.user_metadata?.full_name || user.email?.split('@')[0]}
            </h2>
            <p className="text-xs text-text-muted truncate px-2 mb-6">{user.email}</p>
            
            <div className="space-y-2">
              <button 
                onClick={() => setActiveTab('orders')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  activeTab === 'orders' ? 'bg-primary text-bg-main' : 'bg-bg-input text-text-main hover:bg-bg-input/80'
                }`}
              >
                <Package className={`w-4 h-4 ${activeTab === 'orders' ? 'text-bg-main' : 'text-text-muted'}`} />
                My Orders
              </button>
              <button 
                onClick={() => setActiveTab('settings')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  activeTab === 'settings' ? 'bg-primary text-bg-main' : 'bg-bg-input text-text-main hover:bg-bg-input/80'
                }`}
              >
                <Settings className={`w-4 h-4 ${activeTab === 'settings' ? 'text-bg-main' : 'text-text-muted'}`} />
                Account Settings
              </button>
              {isAdmin && (
                <button 
                  onClick={() => navigate('/admin')}
                  className="w-full flex items-center gap-3 px-4 py-3 bg-bg-input hover:bg-bg-input/80 rounded-xl text-sm font-medium text-text-main transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  Admin Panel
                </button>
              )}
              <button 
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-4 py-3 bg-red-500/10 hover:bg-red-500/20 rounded-xl text-sm font-medium text-red-500 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          {message && (
            <div className={`mb-6 p-4 rounded-xl border ${
              message.type === 'success' ? 'bg-primary/10 border-primary/20 text-primary' : 'bg-red-500/10 border-red-500/20 text-red-500'
            }`}>
              {message.text}
            </div>
          )}

          {activeTab === 'orders' ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-text-main">Order History</h1>
                <span className="text-sm text-text-muted">{orders.length} orders</span>
              </div>

              {loading ? (
                <div className="flex justify-center py-12">
                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : orders.length === 0 ? (
                <div className="bg-bg-card border border-border-subtle rounded-2xl p-12 text-center">
                  <Package className="w-12 h-12 text-text-muted/30 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-text-main mb-2">No orders yet</h3>
                  <p className="text-text-muted mb-6">When you place an order, it will appear here.</p>
                  <button 
                    onClick={() => navigate('/')}
                    className="px-6 py-2 bg-primary text-bg-main rounded-lg font-bold hover:bg-primary-hover transition-colors"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                <div className="grid gap-4">
                  {orders.map((order) => (
                    <div key={order.id} className="bg-bg-card border border-border-subtle rounded-xl p-6">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pb-4 border-b border-border-subtle/50">
                        <div>
                          <p className="text-xs text-text-muted font-mono mb-1">Order #{order.id.substring(0, 8)}</p>
                          <p className="text-sm text-text-muted/80">{new Date(order.created_at).toLocaleDateString()}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {order.status === 'processing' ? (
                            <span className="flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider rounded-lg">
                              <CheckCircle className="w-3.5 h-3.5" /> Confirmed
                            </span>
                          ) : (
                            <span className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 text-amber-500 text-xs font-bold uppercase tracking-wider rounded-lg">
                              <Clock className="w-3.5 h-3.5" /> Pending
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        {order.items?.map((item: any, idx: number) => (
                          <div key={idx} className="flex justify-between items-center text-sm">
                            <span className="text-text-muted">
                              {item.quantity}x <span className="text-text-main">{item.name}</span>
                              <span className="block text-[10px] text-primary font-bold font-mono">ID: {item.productId || 'N/A'}</span>
                            </span>
                            <span className="text-text-main">৳{(item.price * item.quantity).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                      
                      <div className="mt-4 pt-4 border-t border-border-subtle/50 flex flex-col sm:flex-row justify-between items-center gap-4">
                        <div className="flex flex-col">
                          <span className="text-sm text-text-muted">Total Amount</span>
                          <span className="text-lg font-bold text-primary">৳{order.total?.toLocaleString()}</span>
                        </div>
                        
                        {order.status === 'processing' && (
                          <button
                            onClick={async () => await generateReceipt(order, user.user_metadata?.full_name || user.email?.split('@')[0] || 'Customer')}
                            className="flex items-center gap-2 px-4 py-2 bg-primary text-bg-main rounded-lg text-sm font-bold hover:bg-primary-hover transition-colors shadow-lg shadow-primary/20"
                          >
                            <Download className="w-4 h-4" />
                            Download Receipt
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-text-main">Account Settings</h1>
                {!isEditing && (
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-bg-input hover:bg-bg-input/80 rounded-lg text-sm font-medium text-text-main transition-colors"
                  >
                    <Settings className="w-4 h-4" />
                    Edit Profile
                  </button>
                )}
              </div>

              <div className="bg-bg-card border border-border-subtle rounded-2xl p-8">
                {isEditing ? (
                  <form onSubmit={handleUpdateProfile} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Full Name</label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                          <input
                            type="text"
                            value={formData.full_name}
                            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                            className="w-full bg-bg-input border border-border-subtle rounded-xl py-3 pl-10 pr-4 text-text-main placeholder:text-text-muted/50 focus:outline-none focus:border-primary transition-colors"
                            placeholder="Your full name"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Phone Number</label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                          <input
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className="w-full bg-bg-input border border-border-subtle rounded-xl py-3 pl-10 pr-4 text-text-main placeholder:text-text-muted/50 focus:outline-none focus:border-primary transition-colors"
                            placeholder="Your phone number"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Delivery Address</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 w-4 h-4 text-text-muted" />
                        <textarea
                          value={formData.address}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          rows={3}
                          className="w-full bg-bg-input border border-border-subtle rounded-xl py-3 pl-10 pr-4 text-text-main placeholder:text-text-muted/50 focus:outline-none focus:border-primary transition-colors resize-none"
                          placeholder="Your full delivery address"
                        />
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 flex items-center justify-center gap-2 bg-primary text-bg-main py-3 rounded-xl font-bold hover:bg-primary-hover transition-colors disabled:opacity-50"
                      >
                        <Save className="w-4 h-4" />
                        {loading ? 'Saving...' : 'Save Changes'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="flex-1 flex items-center justify-center gap-2 bg-bg-input text-text-main py-3 rounded-xl font-bold hover:bg-bg-input/80 transition-colors"
                      >
                        <X className="w-4 h-4" />
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-text-muted uppercase tracking-wider">Full Name</p>
                        <p className="text-text-main font-medium">{user.user_metadata?.full_name || 'Not set'}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-text-muted uppercase tracking-wider">Email Address</p>
                        <div className="flex items-center gap-2 text-text-main font-medium">
                          <Mail className="w-4 h-4 text-text-muted" />
                          {user.email}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-text-muted uppercase tracking-wider">Phone Number</p>
                        <div className="flex items-center gap-2 text-text-main font-medium">
                          <Phone className="w-4 h-4 text-text-muted" />
                          {user.user_metadata?.phone || 'Not set'}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-text-muted uppercase tracking-wider">Account Status</p>
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-primary rounded-full"></span>
                          <span className="text-text-main font-medium">Active</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs font-bold text-text-muted uppercase tracking-wider">Delivery Address</p>
                      <div className="flex items-start gap-2 text-text-main font-medium">
                        <MapPin className="w-4 h-4 text-text-muted mt-1" />
                        <p>{user.user_metadata?.address || 'No address saved yet'}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
