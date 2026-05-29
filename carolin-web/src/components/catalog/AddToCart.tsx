'use client';

import { useState } from 'react';
import type { ProductVariant } from '@/types/catalog';
import { useCart } from '@/context/CartContext';

interface AddToCartProps {
  variants: ProductVariant[];
  basePrice: number;
}

export default function AddToCart({ variants, basePrice }: AddToCartProps) {
  const { addItem, openCart, isCartLoading } = useCart();
  
  // Select the first variant by default if available
  const [selectedVariantId, setSelectedVariantId] = useState<number>(
    variants.length > 0 ? variants[0].id : 0
  );
  const [quantity, setQuantity] = useState<number>(1);

  const selectedVariant = variants.find((v) => v.id === selectedVariantId);
  
  // Calculate dynamic price based on the selected variant
  const currentPrice = selectedVariant?.price_override ?? basePrice;
  const isOutOfStock = !selectedVariant || selectedVariant.stock_quantity === 0;

  const handleAddToCart = async () => {
    if (isOutOfStock || !selectedVariant) return;
    
    try {
      await addItem({
        variantId: selectedVariant.id,
        sku: selectedVariant.sku,
        price: currentPrice,
        quantity: quantity
      });
      openCart();
    } catch (err) {
      console.error(err);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fa-IR', {
      style: 'currency',
      currency: 'IRR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="flex flex-col gap-6 mt-6 pt-6 border-t border-surface-border">
      {/* Dynamic Price Display */}
      <div className="text-3xl font-bold text-brand-400">
        {formatCurrency(currentPrice)}
      </div>

      {/* Variant Selection */}
      {variants.length > 0 && (
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-slate-300">Select Variant</label>
          <div className="flex flex-wrap gap-2">
            {variants.map((variant) => {
              const isSelected = variant.id === selectedVariantId;
              const isVariantOutOfStock = variant.stock_quantity === 0;
              
              return (
                <button
                  key={variant.id}
                  onClick={() => {
                    setSelectedVariantId(variant.id);
                    setQuantity(1); // Reset quantity when changing variants
                  }}
                  disabled={isVariantOutOfStock}
                  className={`
                    px-4 py-2 rounded-xl border text-sm font-medium transition-colors
                    ${isSelected 
                      ? 'border-brand-500 bg-brand-500/10 text-brand-300' 
                      : 'border-surface-border text-slate-300 hover:border-slate-500'}
                    ${isVariantOutOfStock ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                  `}
                >
                  {variant.sku}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity and Add to Cart Row */}
      <div className="flex items-center gap-4">
        <div className="flex items-center border border-surface-border rounded-xl bg-surface overflow-hidden">
          <button 
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            className="px-4 py-3 text-slate-300 hover:text-white hover:bg-surface-card transition-colors"
            disabled={isOutOfStock}
          >
            -
          </button>
          <span className="w-12 text-center font-medium text-white">{quantity}</span>
          <button 
            onClick={() => {
              if (selectedVariant && quantity < selectedVariant.stock_quantity) {
                setQuantity(quantity + 1);
              }
            }}
            className="px-4 py-3 text-slate-300 hover:text-white hover:bg-surface-card transition-colors"
            disabled={isOutOfStock || (selectedVariant && quantity >= selectedVariant.stock_quantity)}
          >
            +
          </button>
        </div>

        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock || isCartLoading}
          className={`flex-1 btn-primary py-3 ${(isOutOfStock || isCartLoading) ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isCartLoading ? 'Loading...' : isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
