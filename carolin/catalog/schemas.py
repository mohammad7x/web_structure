# pyrefly: ignore [missing-import]
from ninja import Schema
from typing import List, Optional, Dict, Any

class CategoryOut(Schema):
    id: int
    name: str
    slug: str
    children: List['CategoryOut'] = []

class ProductVariantOut(Schema):
    id: int
    sku: str
    attributes: Dict[str, Any]
    price_override: Optional[float] = None
    stock_quantity: int

class ProductOut(Schema):
    id: int
    title: str
    slug: str
    base_price: float
    variants: List[ProductVariantOut] = []
