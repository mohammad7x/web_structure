from ninja import Router
from django.shortcuts import get_object_or_404
from django.core.exceptions import ValidationError
from ninja.errors import HttpError
from .schemas import CartOut, CartItemIn, CartItemRemoveIn
from .services import get_or_create_cart, add_item_to_cart, update_cart_item, remove_item_from_cart

router = Router(tags=["Cart"])

@router.get("/", response=CartOut)
def view_cart(request):
    """
    Fetches the active shopping cart for the current user or session.
    """
    cart = get_or_create_cart(request)
    return cart

@router.post("/add", response=CartOut)
def add_to_cart(request, payload: CartItemIn):
    """
    Adds a specific ProductVariant to the active shopping cart.
    Returns the fully updated cart state.
    """
    cart = get_or_create_cart(request)
    add_item_to_cart(cart, payload.variant_id, payload.quantity)
    
    # Return the updated cart state
    return cart

@router.post("/update", response=CartOut)
def update_cart(request, payload: CartItemIn):
    """
    Updates the quantity of a specific item in the active cart.
    """
    cart = get_or_create_cart(request)
    try:
        update_cart_item(cart, payload.variant_id, payload.quantity)
    except ValidationError as e:
        error_msg = e.messages[0] if hasattr(e, 'messages') else str(e)
        raise HttpError(400, error_msg)
    
    return cart

@router.post("/remove", response=CartOut)
def remove_from_cart(request, payload: CartItemRemoveIn):
    """
    Completely removes a specific variant from the active cart.
    """
    cart = get_or_create_cart(request)
    remove_item_from_cart(cart, payload.variant_id)
    return cart
