import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, Loader2, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMessage('');

    try {
      const { error } = await supabase
        .from('messages')
        .insert([
          { 
            name: formData.name, 
            email: formData.email, 
            message: formData.message 
          }
        ]);

      if (error) {
        throw error;
      }

      setStatus('success');
      setFormData({ name: '', email: '', message: '' });
      
      // Reset success message after 5 seconds
      setTimeout(() => setStatus('idle'), 5000);
    } catch (error: any) {
      console.error('Contact error:', error);
      setStatus('error');
      setErrorMessage(error.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-text-main mb-4 tracking-tight">Contact <span className="text-primary">Us</span></h1>
        <p className="text-base text-text-muted max-w-xl mx-auto leading-relaxed">
          Have a question? Our team is here to help you every step of the way.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact Info */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-bg-card p-6 rounded-2xl border border-border-subtle">
            <div className="space-y-6">
              <div className="flex gap-4">
                <Mail className="w-5 h-5 text-primary" />
                <div>
                  <h3 className="text-sm font-bold text-text-main">Email</h3>
                  <p className="text-xs text-text-muted">mijantechzone@gmail.com</p>
                </div>
              </div>
              <div className="flex gap-4">
                <Phone className="w-5 h-5 text-primary" />
                <div>
                  <h3 className="text-sm font-bold text-text-main">Phone</h3>
                  <p className="text-xs text-text-muted">+880 1304-667755</p>
                </div>
              </div>
              <div className="flex gap-4">
                <MapPin className="w-5 h-5 text-primary" />
                <div>
                  <h3 className="text-sm font-bold text-text-main">Office</h3>
                  <p className="text-xs text-text-muted">Main Road Nowduly Bazar, Atrai, Naogaon, Bangladesh</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="lg:col-span-2">
          <div className="bg-bg-card p-8 rounded-2xl border border-border-subtle">
            {status === 'success' ? (
              <div className="py-12 text-center space-y-4">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-text-main">Message Sent!</h3>
                <p className="text-text-muted">Thank you for reaching out. We'll get back to you shortly at mijantechzone@gmail.com.</p>
                <button 
                  onClick={() => setStatus('idle')}
                  className="text-primary font-bold text-sm hover:underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Name</label>
                    <input 
                      required
                      type="text" 
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      className="w-full bg-bg-input border border-border-subtle rounded-xl px-4 py-2.5 text-sm focus:ring-1 focus:ring-primary outline-none text-text-main" 
                      placeholder="Your Name"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Email</label>
                    <input 
                      required
                      type="email" 
                      value={formData.email}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                      className="w-full bg-bg-input border border-border-subtle rounded-xl px-4 py-2.5 text-sm focus:ring-1 focus:ring-primary outline-none text-text-main" 
                      placeholder="your@email.com"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Message</label>
                  <textarea 
                    required
                    rows={4} 
                    value={formData.message}
                    onChange={e => setFormData({...formData, message: e.target.value})}
                    className="w-full bg-bg-input border border-border-subtle rounded-xl px-4 py-2.5 text-sm focus:ring-1 focus:ring-primary outline-none resize-none text-text-main"
                    placeholder="How can we help you?"
                  ></textarea>
                </div>

                {status === 'error' && (
                  <p className="text-xs text-red-500 font-medium">{errorMessage}</p>
                )}

                <button 
                  disabled={status === 'loading'}
                  type="submit"
                  className="w-full bg-primary text-bg-main py-3 rounded-xl text-sm font-bold hover:bg-primary-hover transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {status === 'loading' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
