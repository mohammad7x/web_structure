'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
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
  status: string;
  contact_email: string;
  contact_phone: string;
  items: OrderItem[];
}

export default function AdminDashboardClient() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [orders, setOrders] = useState<OrderHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Track which order is currently mutating for a localized loading state
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    // Access control check: Immediately boot non-staff users
    if (!authLoading && (!user || !user.is_staff)) {
      router.replace('/');
      return;
    }

    if (!authLoading && user && user.is_staff) {
      fetchOrders();
    }
  }, [user, authLoading, router]);

  const fetchOrders = async () => {
    try {
      const data = await api.get<OrderHistory[]>('/order/admin/orders');
      setOrders(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load admin orders.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      const updatedOrder = await api.patch<OrderHistory>(
        `/order/admin/orders/${orderId}/status`, 
        { status: newStatus }
      );
      // Replace the old order state with the newly verified backend state
      setOrders(prev => prev.map(o => o.id === orderId ? updatedOrder : o));
    } catch (err: any) {
      alert(err.message || 'Failed to update order status');
    } finally {
      setUpdatingId(null);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR', {
      style: 'currency',
      currency: 'IRR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (authLoading || isLoading) {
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
      <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl">
        {error}
      </div>
    );
  }

  return (
    <div className="card overflow-x-auto rounded-xl border border-surface-border">
      <table className="w-full text-left border-collapse min-w-[800px]">
        <thead>
          <tr className="border-b border-surface-border bg-surface-card">
            <th className="p-4 text-sm font-semibold text-slate-300">Order ID</th>
            <th className="p-4 text-sm font-semibold text-slate-300">Date</th>
            <th className="p-4 text-sm font-semibold text-slate-300">Customer</th>
            <th className="p-4 text-sm font-semibold text-slate-300">Total</th>
            <th className="p-4 text-sm font-semibold text-slate-300">Action</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-b border-surface-border hover:bg-surface-card/50 transition-colors">
              <td className="p-4 text-xs font-mono text-slate-400 truncate max-w-[120px]" title={order.id}>
                {order.id.split('-')[0]}...
              </td>
              <td className="p-4 text-sm text-white whitespace-nowrap">{formatDate(order.created_at)}</td>
              <td className="p-4">
                <div className="flex flex-col">
                  <span className="text-sm text-white">{order.contact_email}</span>
                  <span className="text-xs text-slate-400">{order.contact_phone}</span>
                </div>
              </td>
              <td className="p-4 text-sm font-bold text-brand-400 whitespace-nowrap">
                {formatCurrency(order.total_amount)}
              </td>
              <td className="p-4">
                <select
                  value={order.status}
                  onChange={(e) => handleStatusChange(order.id, e.target.value)}
                  disabled={updatingId === order.id}
                  className="bg-surface border border-surface-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500 disabled:opacity-50 min-w-[140px]"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="PAID">PAID</option>
                  <option value="SHIPPED">SHIPPED</option>
                  <option value="DELIVERED">DELIVERED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </td>
            </tr>
          ))}
          {orders.length === 0 && (
            <tr>
              <td colSpan={5} className="p-8 text-center text-slate-400">
                No orders found in the system.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
