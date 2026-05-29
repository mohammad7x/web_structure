'use client';

import { useCart } from '@/context/CartContext';
import Link from 'next/link';

export default function CartDrawer() {
  const { isCartOpen, closeCart, items, cartTotal, updateQuantity, removeItem, isCartLoading } = useCart();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR', {
      style: 'currency',
      currency: 'IRR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <>
      {/* Backdrop */}
      {isCartOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity"
          onClick={closeCart}
        />
      )}

      {/* Drawer Panel */}
      <div 
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-surface border-l border-surface-border z-50 transform transition-transform duration-300 ease-in-out ${
          isCartOpen ? 'translate-x-0' : 'translate-x-full'
        } flex flex-col`}
      >
        <div className="p-6 border-b border-surface-border flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Your Cart</h2>
          <button onClick={closeCart} className="text-slate-400 hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          {items.length === 0 ? (
            <p className="text-slate-400 text-center mt-10">Your cart is empty.</p>
          ) : (
            items.map((item) => (
              <div key={item.variantId} className="flex gap-4 items-center">
                <div className="flex-1">
                  <h3 className="text-white font-medium">{item.sku}</h3>
                  <div className="text-brand-400 font-bold mt-1">{formatCurrency(item.price)}</div>
                </div>
                <div className="flex items-center gap-3 border border-surface-border rounded-lg px-2 py-1 bg-surface-card">
                  <button disabled={isCartLoading} onClick={() => updateQuantity(item.variantId, item.quantity - 1)} className="text-slate-400 hover:text-white px-1 disabled:opacity-50">-</button>
                  <span className="text-white text-sm w-4 text-center">{item.quantity}</span>
                  <button disabled={isCartLoading} onClick={() => updateQuantity(item.variantId, item.quantity + 1)} className="text-slate-400 hover:text-white px-1 disabled:opacity-50">+</button>
                </div>
                <button disabled={isCartLoading} onClick={() => removeItem(item.variantId)} className="text-red-400 hover:text-red-300 ml-2 p-2 disabled:opacity-50">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-surface-border bg-surface-card">
            <div className="flex justify-between items-center mb-6">
              <span className="text-slate-300">Subtotal</span>
              <span className="text-xl font-bold text-white">{formatCurrency(cartTotal)}</span>
            </div>
            <Link 
              href="/cart" 
              onClick={closeCart}
              className="w-full btn-primary py-3 flex justify-center items-center"
            >
              View Full Cart
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
