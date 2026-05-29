# pyrefly: ignore [missing-import]
from django.core.exceptions import ObjectDoesNotExist, ValidationError
from .models import Cart, CartItem
from catalog.models import ProductVariant

def get_or_create_cart(request) -> Cart:
    """
    Seamlessly fetches or creates a shopping cart.
    If the user is authenticated, ties the cart to their account.
    Otherwise, relies on the Django session_key for anonymous tracking.
    """
    if request.user.is_authenticated:
        cart, created = Cart.objects.get_or_create(user=request.user)
    else:
        # Ensure the anonymous user has an active Django session
        if not request.session.session_key:
            request.session.create()
        session_key = request.session.session_key
        cart, created = Cart.objects.get_or_create(session_key=session_key, user__isnull=True)
    
    return cart

def add_item_to_cart(cart: Cart, variant_id: int, quantity: int) -> CartItem:
    """
    Adds a specific variant to the cart.
    Validates stock limits and prevents 500 errors on invalid variants.
    """
    try:
        variant = ProductVariant.objects.get(id=variant_id)
    except ObjectDoesNotExist:
        raise ValidationError("The requested product variant does not exist.")
    
    # Calculate the total quantity this cart will hold
    try:
        cart_item = CartItem.objects.get(cart=cart, variant=variant)
        total_requested = cart_item.quantity + quantity
    except CartItem.DoesNotExist:
        cart_item = None
        total_requested = quantity

    # Fail fast if there isn't enough stock
    if variant.stock_quantity < total_requested:
        raise ValidationError(f"Not enough stock. Only {variant.stock_quantity} available.")

    # Apply the addition
    if cart_item:
        cart_item.quantity = total_requested
        cart_item.save()
    else:
        cart_item = CartItem.objects.create(cart=cart, variant=variant, quantity=quantity)
        
    return cart_item

def update_cart_item(cart: Cart, variant_id: int, quantity: int) -> CartItem:
    """
    Updates the quantity of an existing cart item.
    Validates stock limits and ensures quantity > 0.
    """
    if quantity <= 0:
        raise ValidationError("Quantity must be greater than zero.")
        
    try:
        cart_item = CartItem.objects.select_related('variant').get(cart=cart, variant_id=variant_id)
    except CartItem.DoesNotExist:
        raise ValidationError("This item is not in your cart.")
        
    if cart_item.variant.stock_quantity < quantity:
        raise ValidationError(f"Not enough stock. Only {cart_item.variant.stock_quantity} available.")
        
    cart_item.quantity = quantity
    cart_item.save()
    return cart_item

def remove_item_from_cart(cart: Cart, variant_id: int):
    """
    Removes a specific variant from the cart entirely.
    """
    CartItem.objects.filter(cart=cart, variant_id=variant_id).delete()
