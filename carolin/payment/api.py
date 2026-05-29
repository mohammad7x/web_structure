from ninja import Router, Schema
from django.shortcuts import get_object_or_404
from ninja.security import django_auth
from order.models import Order, OrderPaymentStatus
from .services import request_zarinpal_payment, verify_zarinpal_payment
import uuid

router = Router(tags=["Payment"])

# --- Schemas ---
class PaymentRequestIn(Schema):
    order_id: uuid.UUID

class PaymentRequestOut(Schema):
    success: bool
    payment_url: str = None
    error: str = None

class PaymentVerifyIn(Schema):
    authority: str

class PaymentVerifyOut(Schema):
    success: bool
    message: str

# --- Endpoints ---
@router.post("/request", response=PaymentRequestOut, auth=django_auth)
def request_payment(request, payload: PaymentRequestIn):
    """
    Generates a ZarinPal Authority code and returns the payment URL.
    """
    order = get_object_or_404(Order, id=payload.order_id, user=request.user)
    
    if order.payment_status == OrderPaymentStatus.PAID:
        return {"success": False, "error": "Order is already paid."}
        
    result = request_zarinpal_payment(order)
    return result

@router.post("/verify", response=PaymentVerifyOut, auth=django_auth)
def verify_payment(request, payload: PaymentVerifyIn):
    """
    Verifies the transaction after the user returns from ZarinPal.
    """
    order = get_object_or_404(Order, authority_code=payload.authority, user=request.user)
    
    if order.payment_status == OrderPaymentStatus.PAID:
        return {"success": True, "message": "Payment was already verified."}
        
    # Amount must match exactly to prevent tampering
    amount = int(order.total_amount)
    result = verify_zarinpal_payment(payload.authority, amount)
    
    if result.get("success"):
        order.payment_status = OrderPaymentStatus.PAID
        order.transaction_id = str(result.get('ref_id'))
        order.save(update_fields=['payment_status', 'transaction_id'])
        return {"success": True, "message": f"Payment successful. Ref ID: {result.get('ref_id')}"}
    else:
        order.payment_status = OrderPaymentStatus.FAILED
        order.save(update_fields=['payment_status'])
        return {"success": False, "message": "Payment failed or canceled."}
