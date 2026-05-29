from decimal import Decimal
# pyrefly: ignore [missing-import]
from django.core.exceptions import ValidationError
# pyrefly: ignore [missing-import]
from django.db import transaction
from .models import Order, OrderItem
from cart.services import get_or_create_cart
from catalog.models import ProductVariant

SHIPPING_FEE = Decimal('500000.00')

@transaction.atomic
def process_checkout(request, payload) -> Order:
    """
    Converts the active cart into a finalized Order.
    Safely captures the price_at_purchase for each item and calculates the total.
    """
    cart = get_or_create_cart(request)
    
    if not cart.items.exists():
        raise ValidationError("Cannot checkout an empty cart.")

    # Initialize order
    order = Order.objects.create(
        user=request.user if request.user.is_authenticated else None,
        contact_email=payload.contact_email,
        contact_phone=payload.contact_phone,
        shipping_address=payload.shipping_address,
        total_amount=Decimal('0.00')
    )

    total_amount = Decimal('0.00')

    # Convert CartItems to OrderItems and lock in the snapshot price
    for item in cart.items.select_related('variant__product'):
        variant = ProductVariant.objects.select_for_update().get(id=item.variant_id)
        
        # Validate and decrement inventory
        if variant.stock_quantity < item.quantity:
            raise ValidationError(f"Not enough stock available for {variant.product.name}.")
            
        variant.stock_quantity -= item.quantity
        variant.save()
        
        # Prioritize variant price override, fallback to product base price
        current_price = variant.price_override if variant.price_override is not None else variant.product.base_price
        
        OrderItem.objects.create(
            order=order,
            variant=variant,
            quantity=item.quantity,
            price_at_purchase=current_price
        )
        total_amount += current_price * item.quantity

    # Add flat shipping fee
    total_amount += SHIPPING_FEE

    # Finalize Order total
    order.total_amount = total_amount
    order.save()

    # Clear the cart now that checkout is successful
    cart.delete()

    return order

def get_order_history(request) -> list[Order]:
    """
    Retrieves past orders for the authenticated user.
    """
    return list(Order.objects.filter(user=request.user).prefetch_related('items__variant'))
