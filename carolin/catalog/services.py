from typing import List
from django.db.models import Q, Min
from django.db.models.functions import Coalesce
from .models import Category, Product

def get_active_categories() -> List[Category]:
    """
    Fetches all active top-level categories.
    Prefetches children to optimize database hits for the hierarchy.
    """
    return list(Category.objects.filter(
        is_active=True, 
        parent__isnull=True
    ).prefetch_related('children'))

def get_filtered_products(q: str = None, category_slug: str = None, sort: str = None) -> List[Product]:
    queryset = Product.objects.filter(is_active=True).prefetch_related('variants', 'category')
    
    if category_slug:
        queryset = queryset.filter(category__slug=category_slug)
        
    if q:
        queryset = queryset.filter(
            Q(title__icontains=q) | 
            Q(description__icontains=q) |
            Q(variants__sku__icontains=q)
        ).distinct()
        
    # Annotate the lowest effective price (override or base) for accurate sorting
    queryset = queryset.annotate(
        min_price=Min(Coalesce('variants__price_override', 'base_price'))
    )

    if sort == 'price_asc':
        queryset = queryset.order_by('min_price')
    elif sort == 'price_desc':
        queryset = queryset.order_by('-min_price')
    elif sort == 'newest':
        queryset = queryset.order_by('-created_at')
    else:
        queryset = queryset.order_by('-created_at')
        
    return list(queryset)
