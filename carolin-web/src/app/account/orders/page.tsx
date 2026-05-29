import { Metadata } from 'next';
import OrderHistoryClient from '@/components/account/OrderHistoryClient';

export const metadata: Metadata = {
  title: 'My Orders | Caroline',
  description: 'View your order history.',
};

export default function OrdersPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-white mb-8">My Orders</h1>
      <OrderHistoryClient />
    </div>
  );
}
