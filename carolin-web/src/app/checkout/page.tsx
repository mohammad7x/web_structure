import { Metadata } from 'next';
import CheckoutClient from '@/components/checkout/CheckoutClient';

export const metadata: Metadata = {
  title: 'Checkout | Caroline',
  description: 'Secure checkout page.',
};

export default function CheckoutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-white mb-8">Checkout</h1>
      <CheckoutClient />
    </div>
  );
}
