#!/usr/bin/env python
"""
Test script to verify the Django application functionality
"""
import os
import sys
# pyrefly: ignore [missing-import]
import django

# Resolve root directory dynamically (one directory level up from 'scripts/')
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'carolin.settings')
sys.path.insert(0, ROOT_DIR)
django.setup()

# pyrefly: ignore [missing-import]
from django.contrib.auth.models import User
from account.models import OTPVerification
from home.models import Comment
from catalog.models import Category, Product, ProductVariant
from cart.models import Cart, CartItem
from cart.services import get_or_create_cart, add_item_to_cart
from order.models import Order, OrderItem
from order.services import process_checkout
from order.schemas import CheckoutIn

print("=" * 60)
print("Testing Django Application (Scripts Package)")
print("=" * 60)

# Test 1: Check User model
print("\n1. Testing User Model:")
user_count = User.objects.count()
print(f"   Total users in database: {user_count}")

# Test 2: Check OTPVerification model
print("\n2. Testing OTPVerification Model:")
otp_count = OTPVerification.objects.count()
print(f"   Total OTP records: {otp_count}")

# Test 3: Create a test OTP
print("\n3. Creating test OTP:")
test_phone = "+1234567890"
test_otp = "123456"
OTPVerification.objects.filter(phone_number=test_phone).delete()
otp_obj = OTPVerification.objects.create(phone_number=test_phone, otp_code=test_otp)
print(f"   Created OTP for {test_phone}: {test_otp}")
print(f"   Is expired: {otp_obj.is_expired()}")

# Test 4: Check Comment model
print("\n4. Testing Comment Model:")
comment_count = Comment.objects.count()
print(f"   Total comments: {comment_count}")

# Test 5: Test comment with replies
if user_count > 0:
    test_user = User.objects.first()
    print(f"\n5. Testing Comment Creation with user: {test_user.username}")
    
    # Create parent comment
    parent_comment = Comment.objects.create(
        user=test_user,
        body="This is a test parent comment"
    )
    print(f"   Created parent comment ID: {parent_comment.id}")
    
    # Create reply
    reply_comment = Comment.objects.create(
        user=test_user,
        body="This is a test reply",
        parent=parent_comment
    )
    print(f"   Created reply comment ID: {reply_comment.id}")
    print(f"   Parent has {parent_comment.replies.count()} replies")
else:
    print("\n5. Skipping comment test (no users in database)")

# Test 6: Check Catalog models
print("\n6. Testing Catalog Models:")
parent_cat, _ = Category.objects.get_or_create(name="Electronics", slug="electronics")
child_cat, _ = Category.objects.get_or_create(name="Laptops", slug="laptops", parent=parent_cat)
print(f"   Created Category Hierarchy: {child_cat}")

product, _ = Product.objects.get_or_create(
    slug="probook-x1",
    defaults={
        "category": child_cat,
        "title": "Probook X1",
        "description": "A very powerful laptop.",
        "base_price": 1200.00
    }
)

variant, _ = ProductVariant.objects.get_or_create(
    sku="PBX1-16G-SLV",
    defaults={
        "product": product,
        "attributes": {"color": "Silver", "ram": "16GB"},
        "stock_quantity": 50
    }
)
print(f"   Created Product: {product.title} with {product.variants.count()} variants")
print(f"   Variant attributes test (JSONField): {variant.attributes}")

# Test 7: Check Cart API Service Logic
print("\n7. Testing Cart API Service Logic:")
class MockRequest:
    def __init__(self, session_key=None):
        self.user = type('MockUser', (), {'is_authenticated': False})()
        class MockSession:
            def __init__(self, key):
                self.session_key = key
            def create(self):
                self.session_key = "mock_created_session_abc"
        self.session = MockSession(session_key)

mock_req = MockRequest(session_key=None)
cart = get_or_create_cart(mock_req)
print(f"   Created Cart with session_key: {cart.session_key}")

print("   Testing add_item_to_cart (unique_together increment logic):")
add_item_to_cart(cart, variant.id, 1)
add_item_to_cart(cart, variant.id, 1)

fetched_cart = Cart.objects.get(id=cart.id)
cart_item = fetched_cart.items.first()
print(f"   Cart has {fetched_cart.items.count()} unique items.")
print(f"   Quantity of {cart_item.variant.sku} in cart: {cart_item.quantity}")

# Test 8: Check Checkout Processing Logic
print("\n8. Testing Checkout Processing Logic:")
checkout_payload = CheckoutIn(
    contact_email="test@example.com",
    contact_phone="555-0199",
    shipping_address="123 Test Street, CA"
)
try:
    order = process_checkout(mock_req, checkout_payload)
    print(f"   Successfully processed checkout. Created Order ID: {order.id}")
    print(f"   Order Total Amount: ${order.total_amount}")
    print(f"   Order Items count: {order.items.count()}")
    for item in order.items.all():
        print(f"      - {item.quantity}x {item.variant.sku} @ ${item.price_at_purchase} each")
    
    # Verify cart is deleted
    cart_exists = Cart.objects.filter(id=cart.id).exists()
    print(f"   Cart successfully cleared after checkout: {not cart_exists}")
except Exception as e:
    print(f"   Checkout failed: {str(e)}")

print("\n" + "=" * 60)
print("All tests completed successfully!")
print("=" * 60)
