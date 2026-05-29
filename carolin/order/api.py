# pyrefly: ignore [missing-import]
from ninja import Router, Schema
from typing import List
# pyrefly: ignore [missing-import]
from django.core.exceptions import ValidationError
from ninja.security import django_auth
from ninja.errors import HttpError
from django.shortcuts import get_object_or_404
from .schemas import CheckoutIn, OrderOut, OrderHistoryOut, OrderStatusUpdateIn
from .services import process_checkout
from .models import Order

router = Router(tags=["Order"])

class MessageSchema(Schema):
    message: str

@router.post("/checkout", response={200: OrderOut, 400: MessageSchema})
def checkout(request, payload: CheckoutIn):
    """
    Finalizes the active cart into a permanent order.
    """
    try:
        order = process_checkout(request, payload)
        return 200, order
    except ValidationError as e:
        # Standardize the error message extraction
        error_msg = e.message if hasattr(e, 'message') else str(e)
        return 400, {"message": error_msg}

@router.get("/me", response=List[OrderHistoryOut], auth=django_auth)
def my_orders(request):
    """
    Returns a secure, read-only list of the authenticated user's past orders.
    Optimized with prefetch_related to eliminate N+1 queries.
    """
    orders = Order.objects.filter(
        user=request.user
    ).prefetch_related(
        'items',
        'items__variant'
    ).order_by('-created_at')
    
    return orders

@router.get("/admin/orders", response=List[OrderHistoryOut], auth=django_auth)
def admin_orders(request):
    """
    Returns all orders for admin fulfillment.
    Restricted to staff users.
    """
    if not request.user.is_staff:
        raise HttpError(403, "You do not have permission to access this resource.")
        
    return Order.objects.all().prefetch_related(
        'items',
        'items__variant'
    ).order_by('-created_at')

@router.patch("/admin/orders/{order_id}/status", response=OrderHistoryOut, auth=django_auth)
def update_order_status(request, order_id: str, payload: OrderStatusUpdateIn):
    """
    Updates the status of an order. Restricted to staff users.
    """
    if not request.user.is_staff:
        raise HttpError(403, "You do not have permission to perform this action.")
        
    order = get_object_or_404(Order, id=order_id)
    
    order.status = payload.status
    order.save(update_fields=['status'])
    
    return order
