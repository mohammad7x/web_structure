'use client';

import Link from 'next/link';
import { useCart } from '@/context/CartContext';

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('fa-IR', {
    style: 'currency',
    currency: 'IRR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function FullCartView() {
  const { items, cartTotal, updateQuantity, removeItem, isCartLoading } = useCart();

  // --- Empty State ---
  if (items.length === 0) {
    return (
      <div className="card text-center py-16">
        <svg className="w-16 h-16 mx-auto text-slate-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
        <h2 className="text-2xl font-bold text-white mb-2">Your cart is empty</h2>
        <p className="text-slate-400 mb-8">Looks like you haven't added anything to your cart yet.</p>
        <Link href="/" className="btn-primary">
          Continue Shopping
        </Link>
      </div>
    );
  }

  // --- Populated State ---
  const shippingEstimate = 500000; // Placeholder fixed shipping cost
  const finalTotal = cartTotal + shippingEstimate;

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8 items-start">
      
      {/* Left Column: Item List (Span 8) */}
      <div className="lg:col-span-8 flex flex-col gap-4 w-full">
        {items.map((item) => (
          <div key={item.variantId} className="card flex flex-col sm:flex-row gap-6 items-center">
            {/* Image Placeholder */}
            <div className="w-24 h-24 shrink-0 rounded-xl bg-surface-border flex items-center justify-center">
              <span className="text-slate-500 text-xs">Image</span>
            </div>

            {/* Item Details */}
            <div className="flex-1 w-full text-center sm:text-left">
              <h3 className="text-lg font-semibold text-white">{item.sku}</h3>
              <p className="text-brand-400 font-medium mt-1">{formatCurrency(item.price)}</p>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
              {/* Quantity Picker */}
              <div className="flex items-center border border-surface-border rounded-xl bg-surface">
                <button 
                  disabled={isCartLoading}
                  onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                  className="px-3 py-2 text-slate-400 hover:text-white disabled:opacity-50"
                >
                  -
                </button>
                <span className="w-10 text-center font-medium text-white">{item.quantity}</span>
                <button 
                  disabled={isCartLoading}
                  onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                  className="px-3 py-2 text-slate-400 hover:text-white disabled:opacity-50"
                >
                  +
                </button>
              </div>

              {/* Remove Button */}
              <button 
                disabled={isCartLoading}
                onClick={() => removeItem(item.variantId)}
                className="p-2 text-slate-500 hover:text-red-400 transition-colors disabled:opacity-50"
                title="Remove Item"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Right Column: Order Summary (Span 4, Sticky) */}
      <div className="lg:col-span-4 w-full card sticky top-6">
        <h2 className="text-xl font-bold text-white mb-6">Order Summary</h2>
        
        <div className="flex flex-col gap-4 text-sm text-slate-300 border-b border-surface-border pb-6 mb-6">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="font-medium text-white">{formatCurrency(cartTotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Estimated Shipping</span>
            <span className="font-medium text-white">{formatCurrency(shippingEstimate)}</span>
          </div>
          {/* Note: Tax calculations can be added here once defined by business logic */}
        </div>

        <div className="flex justify-between items-center mb-8">
          <span className="text-base font-semibold text-white">Total</span>
          <span className="text-2xl font-bold text-brand-400">{formatCurrency(finalTotal)}</span>
        </div>

        <Link href="/checkout" className="btn-primary w-full py-4 text-base shadow-lg shadow-brand-500/20 text-center block">
          Proceed to Checkout
        </Link>
      </div>

    </div>
  );
}
