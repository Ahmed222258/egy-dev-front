import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Email and password are required');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err: any) {
      const msg = err.message || 'Login failed';
      // If server says "verify email", redirect to OTP page
      if (msg.toLowerCase().includes('verify')) {
        navigate('/verify-otp', { state: { email } });
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-accent/8 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-[400px] h-[400px] bg-accent/5 rounded-full blur-3xl" />
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'linear-gradient(rgba(232,0,13,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(232,0,13,0.5) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }} />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-1 mb-10">
          <span className="font-heading font-black text-3xl tracking-wider text-white uppercase">DRIFT</span>
          <span className="font-heading font-black text-3xl tracking-wider text-accent uppercase">_EGY</span>
        </Link>

        {/* Card */}
        <div className="glass-panel rounded-lg p-8 shadow-2xl">
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-6 h-0.5 bg-accent" />
              <span className="font-mono text-[10px] uppercase tracking-widest text-accent">Authentication</span>
            </div>
            <h1 className="font-heading font-black text-3xl uppercase tracking-tight text-white">Log In</h1>
            <p className="text-sm text-text-muted mt-1">Access your racing license account</p>
          </div>

          {error && (
            <div className="p-3 mb-6 text-xs font-mono bg-accent/10 border border-accent/30 text-accent rounded-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="block font-heading font-bold text-xs uppercase tracking-wider text-text-muted mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-text-dim" size={16} />
                <input
                  type="email"
                  className="w-full pl-10 pr-4 py-3 bg-surface-2 border border-border rounded-sm text-sm text-white placeholder:text-text-dim focus:border-accent focus:outline-none transition-colors duration-200"
                  placeholder="user@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                />
              </div>
            </div>

            <div>
              <label className="block font-heading font-bold text-xs uppercase tracking-wider text-text-muted mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-text-dim" size={16} />
                <input
                  type="password"
                  className="w-full pl-10 pr-4 py-3 bg-surface-2 border border-border rounded-sm text-sm text-white placeholder:text-text-dim focus:border-accent focus:outline-none transition-colors duration-200"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-end">
              <Link to="/forgot-password" className="font-mono text-[11px] uppercase tracking-wider text-accent hover:underline">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-accent hover:bg-accent-hover text-white font-heading font-bold uppercase tracking-widest rounded-sm text-sm transition-all duration-200 shadow-lg shadow-accent/20 hover:shadow-accent/40 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="animate-pulse">Authenticating...</span>
              ) : (
                <>Access Account <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-border" />
            <span className="font-mono text-[10px] uppercase tracking-widest text-text-dim">or</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Sign up link */}
          <div className="text-center">
            <span className="text-sm text-text-muted">Don't have an account?</span>{' '}
            <Link to="/signup" className="font-heading font-bold text-sm uppercase tracking-wider text-accent hover:text-accent-hover transition-colors">
              Sign Up
            </Link>
          </div>
        </div>

        <div className="mt-6 text-center font-mono text-[10px] uppercase tracking-widest text-text-dim">
          Drift_EGY © {new Date().getFullYear()} — Engineered for Velocity
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
