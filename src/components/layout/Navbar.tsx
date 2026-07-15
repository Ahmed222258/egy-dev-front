import React, { useState, useRef, useEffect } from 'react';
import { Search, ShoppingCart, User, Menu, LogOut, ShieldAlert } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

interface NavbarProps {
  logo?: string;
  logoAccent?: string;
  showSearch?: boolean;
  searchPlaceholder?: string;
}

const navLinks = [
  { to: '/',             label: 'Home' },
  { to: '/shop-by-team', label: 'Shop By Team' },
  { to: '/orders',       label: 'My Orders' },
];

const Navbar: React.FC<NavbarProps> = ({
  logo = 'DRIFT',
  logoAccent = '_EGY',
  showSearch = true,
  searchPlaceholder = 'Find Your Gear...',
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const { cartCount } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Close menus when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  function setShowShopByTeamMenu(arg0: boolean) {
    throw new Error('Function not implemented.');
  }

  return (
    <nav className="sticky top-0 z-50 bg-bg/95 backdrop-blur-md border-b border-border">
      <div className="max-w-[1280px] mx-auto px-6 flex items-center h-16 gap-6 justify-between">
        
        {/* Left Side: Logo & Links */}
        <div className="flex items-center gap-8">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-heading font-black text-2xl tracking-wider text-white uppercase shrink-0">
            <img src="/Logo.png" alt="DRIFT_EGY Logo" className="h-10 w-auto object-contain" />
            <span>{logo}<span className="text-accent">{logoAccent}</span></span>
          </Link>

          {/* Links */}
          <div className="hidden md:flex items-center gap-5">
            {navLinks.map((link) => (
              <NavLink
                key={link.label}
                to={link.to}
                className={({ isActive }) =>
                  `relative font-heading font-semibold text-sm tracking-wider uppercase pb-1 transition-colors duration-200 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-accent after:transition-all after:duration-250 text-text-muted hover:text-white ${
                    isActive ? 'text-white after:w-full' : 'after:w-0 hover:after:w-full'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </div>

        {/* Center: Search */}
        {showSearch && (
          <div className="hidden md:flex items-center gap-2 bg-surface-2 border border-border rounded-sm px-3 py-1.5 min-w-[220px] focus-within:border-border-2 transition-colors duration-150">
            <Search size={14} className="text-text-dim" />
            <input 
              placeholder={searchPlaceholder} 
              aria-label="Search" 
              className="text-xs text-text-secondary w-full placeholder:text-text-dim placeholder:text-[10px] placeholder:tracking-wider placeholder:uppercase bg-transparent focus:outline-none" 
            />
          </div>
        )}

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* User Profile Menu */}
          <div className="relative" ref={profileMenuRef}>
            {user ? (
              <button 
                onClick={() => { setShowProfileMenu(!showProfileMenu); setShowShopByTeamMenu(false); }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md hover:bg-surface-2 text-text-secondary hover:text-white transition-all duration-150"
              >
                <User size={16} />
                <span className="font-heading font-bold text-xs uppercase tracking-wider hidden sm:inline">{user.name.split(' ')[0]}</span>
                {!user.isVerified && <ShieldAlert size={14} className="text-amber-500" />}
              </button>
            ) : (
              <Link 
                to="/login"
                className="flex items-center justify-center w-9 h-9 rounded-md text-text-muted hover:text-white hover:bg-surface-2 transition-all duration-150" 
                aria-label="Account"
              >
                <User size={18} />
              </Link>
            )}

            {/* Profile Dropdown */}
            {showProfileMenu && user && (
              <div className="absolute right-0 mt-2 w-48 rounded-md bg-surface border border-border shadow-xl py-2 z-50 text-white font-mono text-xs">
                <div className="px-4 py-2 border-b border-border">
                  <div className="font-bold text-white truncate">{user.name}</div>
                  <div className="text-[10px] text-text-muted truncate">{user.email}</div>
                  <div className="text-[9px] uppercase tracking-wider font-bold text-accent mt-0.5">{user.role}</div>
                </div>
                {!user.isVerified && (
                  <Link 
                    to="/verify-otp"
                    onClick={() => setShowProfileMenu(false)}
                    className="w-full text-left px-4 py-2 hover:bg-surface-2 text-amber-400 flex items-center gap-1.5"
                  >
                    <ShieldAlert size={12} />
                    Verify Account
                  </Link>
                )}
                <button 
                  onClick={() => { logout(); setShowProfileMenu(false); }}
                  className="w-full text-left px-4 py-2 hover:bg-surface-2 text-accent flex items-center gap-1.5"
                >
                  <LogOut size={12} />
                  Log Out
                </button>
              </div>
            )}
          </div>

          {/* Cart Icon */}
          <Link to="/cart" className="relative flex items-center justify-center w-9 h-9 rounded-md text-text-muted hover:text-white hover:bg-surface-2 transition-all duration-150" aria-label={`Cart (${cartCount} items)`}>
            <ShoppingCart size={18} />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-accent text-white font-mono text-[9px] font-bold rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            className="flex md:hidden items-center justify-center w-9 h-9 rounded-md text-text-muted hover:text-white hover:bg-surface-2 transition-all duration-150"
            aria-label="Menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Menu size={18} />
          </button>
        </div>
      </div>

      {/* Mobile Links */}
      {menuOpen && (
        <div className="md:hidden border-t border-border bg-bg/95 p-4 space-y-3 font-heading uppercase tracking-wider text-xs">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="block py-2 text-text-muted hover:text-white"
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          {showSearch && (
            <div className="flex items-center gap-2 bg-surface-2 border border-border rounded-sm px-3 py-2">
              <Search size={14} className="text-text-dim" />
              <input 
                placeholder={searchPlaceholder} 
                className="text-xs text-text-secondary w-full bg-transparent focus:outline-none" 
              />
            </div>
          )}
        </div>
      )}

    </nav>
  );
};

export default Navbar;
