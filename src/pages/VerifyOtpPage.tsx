import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck, RotateCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const VerifyOtpPage: React.FC = () => {
  const { verifyOtp, resendOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const emailFromState = (location.state as any)?.email || '';

  const [email, setEmail] = useState(emailFromState);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Auto-focus first input
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) {
      // Handle paste: distribute characters across inputs
      const chars = value.replace(/\D/g, '').split('').slice(0, 6);
      const newOtp = [...otp];
      chars.forEach((char, i) => {
        if (index + i < 6) newOtp[index + i] = char;
      });
      setOtp(newOtp);
      const nextIndex = Math.min(index + chars.length, 5);
      inputRefs.current[nextIndex]?.focus();
      return;
    }

    if (!/^\d*$/.test(value)) return; // Only digits

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpCode = otp.join('');
    if (!email) {
      setError('Email is required');
      return;
    }
    if (otpCode.length !== 6) {
      setError('Please enter the complete 6-digit code');
      return;
    }
    setError('');
    setMessage('');
    setLoading(true);
    try {
      await verifyOtp(email, otpCode);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Invalid OTP');
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email || countdown > 0) return;
    setResending(true);
    setError('');
    setMessage('');
    try {
      await resendOtp(email);
      setMessage('A new verification code has been sent to your email.');
      setCountdown(60);
    } catch (err: any) {
      setError(err.message || 'Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/6 rounded-full blur-3xl" />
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
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center">
              <ShieldCheck className="text-accent" size={32} />
            </div>
          </div>

          <div className="text-center mb-8">
            <h1 className="font-heading font-black text-3xl uppercase tracking-tight text-white">Verify OTP</h1>
            <p className="text-sm text-text-muted mt-2">
              We sent a 6-digit verification code to
            </p>
            {email && (
              <p className="font-mono text-sm text-accent mt-1">{email}</p>
            )}
          </div>

          {error && (
            <div className="p-3 mb-6 text-xs font-mono bg-accent/10 border border-accent/30 text-accent rounded-sm">
              {error}
            </div>
          )}
          {message && (
            <div className="p-3 mb-6 text-xs font-mono bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-sm">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Email field (shown only if not passed via state) */}
            {!emailFromState && (
              <div>
                <label className="block font-heading font-bold text-xs uppercase tracking-wider text-text-muted mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  className="w-full px-4 py-3 bg-surface-2 border border-border rounded-sm text-sm text-white placeholder:text-text-dim focus:border-accent focus:outline-none transition-colors duration-200"
                  placeholder="user@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            )}

            {/* OTP 6-digit inputs */}
            <div>
              <label className="block font-heading font-bold text-xs uppercase tracking-wider text-text-muted mb-3 text-center">
                Verification Code
              </label>
              <div className="flex gap-2.5 justify-center">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => { inputRefs.current[index] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    className={`w-12 h-14 text-center text-xl font-mono font-bold rounded-sm border transition-all duration-200 focus:outline-none ${
                      digit
                        ? 'bg-surface-2 border-accent text-white shadow-sm shadow-accent/20'
                        : 'bg-surface-2 border-border text-white focus:border-accent'
                    }`}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={(e) => {
                      e.preventDefault();
                      const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
                      if (pasted) handleOtpChange(0, pasted);
                    }}
                  />
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-accent hover:bg-accent-hover text-white font-heading font-bold uppercase tracking-widest rounded-sm text-sm transition-all duration-200 shadow-lg shadow-accent/20 hover:shadow-accent/40 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="animate-pulse">Verifying...</span>
              ) : (
                'Verify & Continue'
              )}
            </button>
          </form>

          {/* Resend */}
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
            <span className="font-mono text-[11px] text-text-dim uppercase tracking-wider">
              Didn't receive code?
            </span>
            <button
              onClick={handleResend}
              disabled={countdown > 0 || resending}
              className={`flex items-center gap-1.5 font-heading font-bold text-xs uppercase tracking-wider transition-colors ${
                countdown > 0 || resending
                  ? 'text-text-dim cursor-not-allowed'
                  : 'text-accent hover:text-accent-hover'
              }`}
            >
              <RotateCw size={12} className={resending ? 'animate-spin' : ''} />
              {countdown > 0 ? `Resend in ${countdown}s` : resending ? 'Sending...' : 'Resend Code'}
            </button>
          </div>

          {/* Back to login */}
          <div className="text-center mt-6">
            <Link to="/login" className="font-mono text-[11px] uppercase tracking-wider text-text-muted hover:text-white transition-colors">
              ← Back to Login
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

export default VerifyOtpPage;
