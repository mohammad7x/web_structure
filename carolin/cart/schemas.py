from ninja import Schema
from typing import List, Any, Dict, Optional
import uuid

class CartVariantOut(Schema):
    id: int
    sku: str
    attributes: Dict[str, Any]
    price_override: Optional[float] = None

class CartItemIn(Schema):
    variant_id: int
    quantity: int = 1

class CartItemRemoveIn(Schema):
    variant_id: int

class CartItemOut(Schema):
    id: int
    variant: CartVariantOut
    quantity: int

class CartOut(Schema):
    id: uuid.UUID
    items: List[CartItemOut] = []
