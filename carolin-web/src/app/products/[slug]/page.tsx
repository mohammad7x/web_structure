import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import type { Product } from '@/types/catalog';
import AddToCart from '@/components/catalog/AddToCart';

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Fetch helper with Next.js 15 cache revalidation
async function getProduct(slug: string): Promise<Product | null> {
  try {
    // We fetch the catalog list and filter by slug server-side.
    // If the catalog grows massive, we can add a dedicated single-product endpoint to Django later.
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/catalog/products`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) return null;
    
    const products: Product[] = await res.json();
    return products.find((p) => p.slug === slug) || null;
  } catch (err) {
    console.error('[getProduct] Fetch error:', err);
    return null;
  }
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const product = await getProduct(resolvedParams.slug);
  
  if (!product) return { title: 'Product Not Found — Carolin' };
  
  return {
    title: `${product.title} — Carolin`,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const resolvedParams = await params;
  const product = await getProduct(resolvedParams.slug);

  if (!product) {
    notFound();
  }

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-2 gap-10 py-8">
      {/* Left side: Image Gallery */}
      <div className="w-full aspect-square bg-surface-card border border-surface-border rounded-2xl flex items-center justify-center overflow-hidden">
        <span className="text-slate-500 text-lg font-medium">Product Image Placeholder</span>
      </div>

      {/* Right side: Product Details */}
      <div className="flex flex-col">
        <h1 className="text-4xl font-bold text-white tracking-tight">
          {product.title}
        </h1>
        
        {/* Description placeholder since it's not currently surfaced in the Django schema */}
        <p className="mt-4 text-slate-400 leading-relaxed text-lg">
          Experience premium quality and exquisite design. This exceptional product has been meticulously crafted to elevate your daily routine.
        </p>

        {/* Client Component for interactivity */}
        <AddToCart variants={product.variants} basePrice={product.base_price} />
      </div>
    </div>
  );
}
