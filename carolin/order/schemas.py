# pyrefly: ignore [missing-import]
from ninja import Schema
from typing import List, Any, Dict, Optional
from datetime import datetime
import uuid

class CheckoutIn(Schema):
    contact_email: str
    contact_phone: str
    shipping_address: str

class OrderVariantOut(Schema):
    id: int
    sku: str
    attributes: Dict[str, Any]

class OrderItemOut(Schema):
    variant: OrderVariantOut
    quantity: int
    price_at_purchase: float

class OrderOut(Schema):
    id: uuid.UUID
    status: str
    total_amount: float
    contact_email: str
    contact_phone: str
    shipping_address: str
    created_at: datetime
    items: List[OrderItemOut] = []

class OrderItemHistoryOut(Schema):
    variant_name: str
    quantity: int
    price_at_purchase: float

    @staticmethod
    def resolve_variant_name(obj):
        return str(obj.variant) if obj.variant else "Archived Product"

class OrderHistoryOut(Schema):
    id: uuid.UUID
    created_at: datetime
    total_amount: float
    payment_status: str
    shipping_status: str
    tracking_number: Optional[str] = None
    items: List[OrderItemHistoryOut]

class OrderStatusUpdateIn(Schema):
    status: str
