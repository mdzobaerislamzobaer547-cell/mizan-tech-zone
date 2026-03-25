import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Mail, Lock, AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  
  const navigate = useNavigate();
  const location = useLocation();

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address.');
      return;
    }
    
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      // Explicitly setting the Netlify URL to ensure the reset link points to the live site
      const redirectUrl = window.location.hostname.includes('netlify.app') 
        ? `${window.location.origin}/reset-password`
        : 'https://tiny-malabi-479f99.netlify.app/reset-password';

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectUrl,
      });
      if (error) throw error;
      setSuccessMsg('Password reset link has been sent to your email.');
    } catch (err: any) {
      console.error("Reset password error:", err);
      setError(err.message || 'An error occurred while sending reset link.');
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data.session) {
          const from = location.state?.from?.pathname || '/profile';
          navigate(from, { replace: true });
        }
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        
        if (data.user && data.user.identities && data.user.identities.length === 0) {
          setError("This email is already registered. Please sign in.");
        } else {
          setSuccessMsg('Successfully signed up! Please check your email for the confirmation link.');
          setIsLogin(true);
        }
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      if (err.message === 'Invalid login credentials') {
        setError('Invalid email or password. Please try again.');
      } else {
        setError(err.message || 'An error occurred during authentication.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-md w-full space-y-8 bg-bg-card p-8 rounded-[2rem] border border-border-subtle shadow-2xl shadow-primary/5">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-text-main tracking-tight">
            {isForgotPassword ? 'Reset Password' : (isLogin ? 'Welcome back' : 'Create an account')}
          </h2>
          <p className="mt-2 text-sm text-text-muted">
            {isForgotPassword ? 'Enter your email to reset your password' : (isLogin ? 'Sign in to access your profile' : 'Join MIZAN TECH ZONE today')}
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl flex items-start gap-3 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {successMsg && (
          <div className="bg-primary/10 border border-primary/20 text-primary p-4 rounded-xl flex items-start gap-3 text-sm">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <p>{successMsg}</p>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={isForgotPassword ? handleForgotPassword : handleAuth}>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-text-muted" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-bg-input border border-border-subtle rounded-xl pl-11 pr-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none text-text-main transition-all"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            {!isForgotPassword && (
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-text-muted" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-bg-input border border-border-subtle rounded-xl pl-11 pr-12 py-3 text-sm focus:ring-2 focus:ring-primary outline-none text-text-main transition-all"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-text-muted hover:text-primary transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl text-sm font-bold text-bg-main bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary focus:ring-offset-bg-card transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-bg-main border-t-transparent rounded-full animate-spin"></div>
            ) : (
              isForgotPassword ? 'Reset Password' : (isLogin ? 'Sign In' : 'Sign Up')
            )}
          </button>
        </form>

        <div className="text-center mt-6 space-y-2">
          {!isForgotPassword && (
            <button
              onClick={() => {
                setIsForgotPassword(true);
                setError(null);
                setSuccessMsg(null);
              }}
              className="block text-sm text-text-muted hover:text-primary transition-colors"
            >
              Forgot password?
            </button>
          )}
          <button
            onClick={() => {
              if (isForgotPassword) {
                setIsForgotPassword(false);
              } else {
                setIsLogin(!isLogin);
              }
              setError(null);
              setSuccessMsg(null);
            }}
            className="block text-sm text-text-muted hover:text-primary transition-colors"
          >
            {isForgotPassword ? 'Back to Sign In' : (isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
