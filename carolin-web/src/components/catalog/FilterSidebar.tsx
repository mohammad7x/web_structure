'use client';

import { useRouter, useSearchParams } from 'next/navigation';

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export default function FilterSidebar({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentCategory = searchParams.get('category_slug');

  const displayCategories = [
    { name: 'All Products', slug: '' },
    ...(categories || []),
  ];

  const handleCategorySelect = (slug: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (slug) {
      params.set('category_slug', slug);
    } else {
      params.delete('category_slug');
    }
    router.push(`/?${params.toString()}`);
  };

  return (
    <div className="w-full lg:w-64 shrink-0 flex flex-col gap-4">
      <h3 className="text-lg font-bold text-white mb-2 uppercase tracking-wider text-sm">Categories</h3>
      <div className="flex flex-col gap-2">
        {displayCategories.map((cat) => {
          const isActive = (cat.slug === '' && !currentCategory) || currentCategory === cat.slug;
          return (
            <button
              key={cat.name}
              onClick={() => handleCategorySelect(cat.slug)}
              className={`text-left px-4 py-2.5 rounded-lg transition-all text-sm font-medium ${
                isActive 
                  ? 'bg-brand-500/10 text-brand-400 border border-brand-500/30 shadow-sm' 
                  : 'text-slate-400 hover:bg-surface-card hover:text-white border border-transparent'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
