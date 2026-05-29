'use client';

import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const { itemCount, openCart } = useCart();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();
  
  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <header className="bg-surface-card border-b border-surface-border">
      <nav className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">

        {/* Brand Logo */}
        <Link
          href="/"
          className="text-brand-400 font-bold text-xl tracking-tight hover:text-brand-300 transition-colors duration-200"
        >
          Carolin
        </Link>

        {/* Auth Controls & Cart */}
        <div className="flex items-center gap-4">
          
          {/* Cart Icon */}
          <button onClick={openCart} className="relative flex items-center cursor-pointer text-slate-300 hover:text-white transition-colors mr-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-brand-500 text-white text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </button>

          {loading ? (
            // Skeleton placeholder prevents layout shift during session check
            <div className="w-28 h-9 rounded-xl bg-surface-border animate-pulse" />
          ) : user ? (
            <div className="relative">
              <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="btn-ghost flex items-center gap-2"
              >
                <span>My Account</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </button>
              
              {isMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-surface-card border border-surface-border rounded-xl shadow-lg shadow-black/50 overflow-hidden z-50">
                  <div className="py-1">
                    <Link href="/account/profile" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 text-sm text-slate-300 hover:bg-surface hover:text-white transition-colors">
                      Profile
                    </Link>
                    <Link href="/account/orders" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 text-sm text-slate-300 hover:bg-surface hover:text-white transition-colors">
                      Orders
                    </Link>
                    {user.is_staff && (
                      <Link href="/admin" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 text-sm text-brand-400 font-medium hover:bg-surface transition-colors border-t border-surface-border mt-1 pt-2">
                        Admin Dashboard
                      </Link>
                    )}
                    <div className="border-t border-surface-border mt-1 pt-1">
                      <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-surface transition-colors">
                        Logout
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="btn-ghost">
                Login
              </Link>
              <Link href="/register" className="btn-primary">
                Register
              </Link>
            </div>
          )}
        </div>

      </nav>
    </header>
  );
}
