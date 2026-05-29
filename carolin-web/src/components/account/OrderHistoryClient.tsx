'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

// Map Django's OrderHistoryOut schema
interface OrderItem {
  variant_name: string;
  quantity: number;
  price_at_purchase: number;
}

interface OrderHistory {
  id: string;
  created_at: string;
  total_amount: number;
  status: string; // The OrderStatus mapped directly from Django
  items: OrderItem[];
}

export default function OrderHistoryClient() {
  const [orders, setOrders] = useState<OrderHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await api.get<OrderHistory[]>('/order/me');
        setOrders(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load order history.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR', {
      style: 'currency',
      currency: 'IRR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <svg className="animate-spin h-8 w-8 text-brand-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl text-center max-w-2xl mx-auto">
        {error}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-16 card max-w-2xl mx-auto">
        <svg className="w-16 h-16 mx-auto text-slate-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
        <p className="text-slate-400 mb-6 text-lg">You haven't placed any orders yet.</p>
        <Link href="/" className="btn-primary inline-block">Browse Catalog</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {orders.map((order) => (
        <div key={order.id} className="card p-6 border border-surface-border flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-surface-border pb-4 gap-4">
            <div>
              <p className="text-sm text-slate-400">Order ID</p>
              <p className="text-xs font-mono text-slate-300 mt-1">{order.id}</p>
            </div>
            <div className="flex flex-wrap gap-6">
              <div>
                <p className="text-sm text-slate-400">Date Placed</p>
                <p className="text-sm font-medium text-white mt-1">{formatDate(order.created_at)}</p>
              </div>
              <div>
                <p className="text-sm text-slate-400">Total Amount</p>
                <p className="text-sm font-bold text-brand-400 mt-1">{formatCurrency(order.total_amount)}</p>
              </div>
              <div>
                <p className="text-sm text-slate-400">Status</p>
                <span className="inline-block mt-1 px-3 py-1 bg-surface-card border border-surface-border rounded-full text-xs font-medium text-white">
                  {order.status}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-medium text-slate-300">Items Purchased</h3>
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center bg-surface-card p-3 rounded-lg border border-surface-border">
                <div className="flex items-center gap-3">
                  <span className="text-brand-400 font-bold bg-brand-500/10 px-2 py-1 rounded text-xs">{item.quantity}x</span>
                  <span className="text-sm text-white">{item.variant_name}</span>
                </div>
                <span className="text-sm text-slate-300">{formatCurrency(item.price_at_purchase)}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
