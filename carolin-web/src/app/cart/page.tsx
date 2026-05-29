import type { Metadata } from 'next';
import FullCartView from '@/components/cart/FullCartView';

export const metadata: Metadata = {
  title: 'Your Shopping Cart — Carolin',
  description: 'Review your items and proceed to a secure checkout.',
};

export default function CartPage() {
  return (
    <div className="py-8">
      <h1 className="text-3xl font-bold text-white mb-8 tracking-tight">Shopping Cart</h1>
      <FullCartView />
    </div>
  );
}
