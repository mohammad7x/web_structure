'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';

const SHIPPING_FEE = 500000;

export default function CheckoutClient() {
  const router = useRouter();
  const { items, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  
  const [formData, setFormData] = useState({
    contact_email: '',
    contact_phone: '',
    shipping_address: '',
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const prefillForm = async () => {
      if (user) {
        try {
          const profile = await api.get<{email: string, phone_number: string, default_shipping_address: string}>('/auth/profile');
          setFormData(prev => ({
            ...prev,
            contact_email: profile.email || prev.contact_email,
            contact_phone: profile.phone_number || prev.contact_phone,
            shipping_address: profile.default_shipping_address || prev.shipping_address,
          }));
        } catch (e) {
          console.error("Failed to fetch profile for pre-filling", e);
        }
      }
    };
    prefillForm();
  }, [user]);

  const finalTotal = cartTotal + SHIPPING_FEE;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      // 1. Create the Order
      const order = await api.post<{id: string}>('/order/checkout', formData);
      
      // 2. Request Payment Gateway URL
      const paymentData = await api.post<{success: boolean, payment_url: string, error?: string}>(
        '/payment/request', 
        { order_id: order.id }
      );
      
      if (paymentData.success && paymentData.payment_url) {
        clearCart();
        // Redirect the browser entirely to ZarinPal
        window.location.href = paymentData.payment_url;
      } else {
        throw new Error(paymentData.error || 'Failed to initiate payment gateway.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during checkout.');
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR', {
      style: 'currency',
      currency: 'IRR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-12 card max-w-2xl mx-auto">
        <p className="text-slate-400 mb-6 text-lg">Your cart is empty.</p>
        <button onClick={() => router.push('/')} className="btn-primary">Return to Catalog</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col lg:grid lg:grid-cols-12 gap-8 items-start">
      
      {/* Left Column: Form (Span 8) */}
      <div className="lg:col-span-8 w-full card flex flex-col gap-6">
        <h2 className="text-xl font-bold text-white border-b border-surface-border pb-4">Shipping Details</h2>
        
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-slate-300">Email Address</label>
          <input 
            type="email" 
            required
            className="bg-surface border border-surface-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-500 transition-colors"
            value={formData.contact_email}
            onChange={(e) => setFormData({...formData, contact_email: e.target.value})}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-slate-300">Phone Number</label>
          <input 
            type="tel" 
            required
            className="bg-surface border border-surface-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-500 transition-colors"
            value={formData.contact_phone}
            onChange={(e) => setFormData({...formData, contact_phone: e.target.value})}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-slate-300">Full Shipping Address</label>
          <textarea 
            required
            rows={4}
            placeholder="Include street, city, state, and postal code"
            className="bg-surface border border-surface-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-500 transition-colors resize-none"
            value={formData.shipping_address}
            onChange={(e) => setFormData({...formData, shipping_address: e.target.value})}
          />
        </div>
      </div>

      {/* Right Column: Summary (Span 4) */}
      <div className="lg:col-span-4 w-full card sticky top-6">
        <h2 className="text-xl font-bold text-white mb-6">Order Summary</h2>
        
        <div className="flex flex-col gap-4 text-sm text-slate-300 border-b border-surface-border pb-6 mb-6">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="font-medium text-white">{formatCurrency(cartTotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Shipping Fee</span>
            <span className="font-medium text-white">{formatCurrency(SHIPPING_FEE)}</span>
          </div>
        </div>

        <div className="flex justify-between items-center mb-8">
          <span className="text-base font-semibold text-white">Total</span>
          <span className="text-2xl font-bold text-brand-400">{formatCurrency(finalTotal)}</span>
        </div>

        <button 
          type="submit" 
          disabled={isLoading}
          className={`btn-primary w-full py-4 text-base shadow-lg shadow-brand-500/20 flex justify-center items-center ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isLoading ? (
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            'Place Order'
          )}
        </button>
      </div>

    </form>
  );
}
