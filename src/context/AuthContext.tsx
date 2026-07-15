import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api, User } from '../services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ message: string }>;
  signup: (name: string, email: string, password: string, phone?: string) => Promise<{ user: User; message: string }>;
  verifyOtp: (email: string, otp: string) => Promise<{ user: User }>;
  resendOtp: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // On mount, try to fetch the profile using the HttpOnly cookie.
  // If the cookie exists and is valid, the user is restored silently.
  // If not, we simply stay logged out (no error shown).
  useEffect(() => {
    const init = async () => {
      try {
        const { data } = await api.user.getProfile();
        setUser(data);
      } catch {
        // Cookie missing or expired — stay logged out silently
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const refreshProfile = async () => {
    try {
      const { data } = await api.user.getProfile();
      setUser(data);
    } catch {
      setUser(null);
    }
  };

  const login = async (email: string, password: string) => {
    const res = await api.auth.login(email, password);
    // After login, fetch profile to populate user
    await refreshProfile();
    return res;
  };

  const signup = async (name: string, email: string, password: string, phone?: string) => {
    return await api.user.signup(name, email, password, phone);
    // Don't set user here — user needs to verify OTP first
  };

  const verifyOtp = async (email: string, otp: string) => {
    const res = await api.auth.verifyOtp(email, otp);
    setUser(res.user);
    return res;
  };

  const resendOtp = async (email: string) => {
    await api.auth.resendOtp(email);
  };

  const logout = async () => {
    setUser(null);
    // Backend clears the HttpOnly cookie; JavaScript cannot do this directly
    await api.user.logout();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, verifyOtp, resendOtp, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
