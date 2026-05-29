import { Suspense } from 'react';
import { Product } from '@/types/catalog';
import ProductCard from '@/components/catalog/ProductCard';
import CatalogToolbar from '@/components/catalog/CatalogToolbar';
import FilterSidebar from '@/components/catalog/FilterSidebar';

async function getProducts(resolvedSearchParams: { [key: string]: string | string[] | undefined }) {
  const params = new URLSearchParams();
  if (resolvedSearchParams.q) params.set('q', resolvedSearchParams.q as string);
  if (resolvedSearchParams.category_slug) params.set('category_slug', resolvedSearchParams.category_slug as string);
  if (resolvedSearchParams.sort) params.set('sort', resolvedSearchParams.sort as string);

  // cache: 'no-store' ensures we always fetch the latest DB state for dynamic queries
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/catalog/products?${params.toString()}`, {
    cache: 'no-store'
  });
  
  if (!res.ok) throw new Error('Failed to fetch products');
  return res.json();
}

async function getCategories() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/catalog/categories`, {
    next: { revalidate: 3600 } // Cache categories for 1 hour
  });
  if (!res.ok) return [];
  return res.json();
}

export default async function Home(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const searchParams = await props.searchParams;

  const [products, categories] = await Promise.all([
    getProducts(searchParams),
    getCategories()
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      
      <div className="mb-8 border-b border-surface-border pb-8 text-center sm:text-left">
        <h1 className="text-4xl font-extrabold text-white mb-4 tracking-tight">Discover the Latest Tech</h1>
        <p className="text-xl text-slate-400">Upgrade your setup with our premium selection.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Left Sidebar (Categories) */}
        <Suspense fallback={<div className="w-64 animate-pulse bg-surface-card h-96 rounded-xl"></div>}>
          <FilterSidebar categories={categories} />
        </Suspense>

        {/* Right Content Area */}
        <div className="flex-1 flex flex-col">
          <Suspense fallback={<div className="h-16 animate-pulse bg-surface-card rounded-xl mb-8"></div>}>
            <CatalogToolbar />
          </Suspense>

          {products.length === 0 ? (
            <div className="text-center py-20 card">
              <svg className="w-16 h-16 mx-auto text-slate-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <p className="text-xl text-slate-400">No products found matching your criteria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((product: Product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
