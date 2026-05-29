# pyrefly: ignore [missing-import]
from ninja import Router
from typing import List, Optional
from .schemas import CategoryOut, ProductOut
from .services import get_active_categories, get_filtered_products

router = Router(tags=["Catalog"])

@router.get("/categories", response=List[CategoryOut])
def list_categories(request):
    """Returns active top-level categories and their nested hierarchy."""
    return get_active_categories()

@router.get("/products", response=List[ProductOut])
def list_products(
    request, 
    q: Optional[str] = None, 
    category_slug: Optional[str] = None, 
    sort: Optional[str] = None
):
    """Returns active products alongside their specific variant inventory."""
    return get_filtered_products(q=q, category_slug=category_slug, sort=sort)
