import Link from 'next/link';
import type { Product } from '@/types/catalog';

interface ProductCardProps {
  product: Product;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('fa-IR', {
    style: 'currency',
    currency: 'IRR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ProductCard({ product }: ProductCardProps) {
  // Use the first variant's price_override if available, else fall back to base_price
  const displayPrice = product.variants[0]?.price_override ?? product.base_price;

  // Aggregate total available stock across all variants
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock_quantity, 0);
  const isOutOfStock = totalStock === 0;

  return (
    <div className="card flex flex-col gap-4 hover:border-brand-700 transition-colors duration-200 group">
      {/* Product Image Placeholder */}
      <div className="w-full aspect-square rounded-xl bg-surface-border flex items-center justify-center overflow-hidden">
        <span className="text-slate-500 text-sm">No Image</span>
      </div>

      {/* Product Info */}
      <div className="flex flex-col gap-1 flex-1">
        <h2 className="text-white font-semibold text-base leading-snug group-hover:text-brand-300 transition-colors duration-200">
          {product.title}
        </h2>

        <p className="text-brand-400 font-bold text-lg mt-1">
          {formatCurrency(displayPrice)}
        </p>

        <p className="text-xs mt-1">
          {isOutOfStock ? (
            <span className="badge badge-error">Out of Stock</span>
          ) : (
            <span className="text-slate-500">{totalStock} in stock</span>
          )}
        </p>
      </div>

      {/* Action */}
      <Link
        href={`/products/${product.slug}`}
        className={`btn-primary w-full text-center text-sm ${isOutOfStock ? 'opacity-50 pointer-events-none' : ''}`}
        aria-disabled={isOutOfStock}
      >
        View Details
      </Link>
    </div>
  );
}
