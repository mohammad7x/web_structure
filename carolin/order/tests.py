from django.test import TestCase, RequestFactory
from django.contrib.auth import get_user_model
from django.contrib.admin.sites import AdminSite
from unittest.mock import patch
from decimal import Decimal

from .models import Order, OrderItem, OrderPaymentStatus, OrderShippingStatus
from .admin import OrderAdmin, mark_as_shipped
from catalog.models import Category, Product, ProductVariant

User = get_user_model()

class OrderPhase11And12Tests(TestCase):
    def setUp(self):
        # Scaffold users
        self.user1 = User.objects.create_user(username="user1", password="password123")
        self.user2 = User.objects.create_user(username="user2", password="password123")
        
        # Scaffold catalog items to ensure the variant_name resolver works
        self.category = Category.objects.create(name="Electronics", slug="electronics")
        self.product = Product.objects.create(category=self.category, title="Laptop", slug="laptop", base_price=Decimal('1000.00'))
        self.variant = ProductVariant.objects.create(product=self.product, sku="LAPTOP-123", stock_quantity=50)

        # Scaffold Order 1 (Belongs to User 1)
        self.order1 = Order.objects.create(
            user=self.user1,
            contact_email="user1@example.com",
            contact_phone="1111111111",
            shipping_address="Address 1",
            total_amount=Decimal('1000.00'),
            payment_status=OrderPaymentStatus.PAID,
            shipping_status=OrderShippingStatus.PENDING,
            tracking_number="TRACK123"
        )
        self.item1 = OrderItem.objects.create(
            order=self.order1,
            variant=self.variant,
            quantity=1,
            price_at_purchase=Decimal('1000.00')
        )
        
        # Scaffold Order 2 (Belongs to User 2)
        self.order2 = Order.objects.create(
            user=self.user2,
            contact_email="user2@example.com",
            contact_phone="2222222222",
            shipping_address="Address 2",
            total_amount=Decimal('2000.00'),
            payment_status=OrderPaymentStatus.PENDING,
            shipping_status=OrderShippingStatus.PENDING
        )

    # --- Phase 11 Tests ---

    @patch('django.contrib.admin.ModelAdmin.message_user')
    def test_admin_mark_as_shipped(self, mock_message_user):
        """
        Phase 11: Verify that the custom admin action successfully bulk-updates 
        the shipping_status of selected orders to SHIPPED.
        """
        # Scaffold a mock admin request
        factory = RequestFactory()
        request = factory.get('/admin/')
        request.user = User.objects.create_superuser(username="admin", password="password")
        
        modeladmin = OrderAdmin(Order, AdminSite())
        
        # Both orders start as PENDING
        queryset = Order.objects.all()
        self.assertEqual(queryset.filter(shipping_status=OrderShippingStatus.SHIPPED).count(), 0)
        
        # Execute the custom admin action
        mark_as_shipped(modeladmin, request, queryset)
        
        # Verify the database updated efficiently
        self.assertEqual(Order.objects.filter(shipping_status=OrderShippingStatus.SHIPPED).count(), 2)
        mock_message_user.assert_called_once()

    # --- Phase 12 Tests ---

    def test_order_history_unauthenticated(self):
        """
        Phase 12: Verify that hitting GET /api/order/history without auth 
        returns a 401 Unauthorized error.
        """
        response = self.client.get("/api/order/history")
        self.assertEqual(response.status_code, 401)

    def test_order_history_isolation(self):
        """
        Phase 12: Verify that hitting the endpoint only returns the orders 
        belonging to the authenticated user.
        """
        # Login as User 1
        self.client.login(username="user1", password="password123")
        response = self.client.get("/api/order/history")
        
        self.assertEqual(response.status_code, 200)
        data = response.json()
        
        # Should strictly isolate User 2's data out of the payload
        self.assertEqual(len(data), 1)
        self.assertEqual(data[0]['id'], str(self.order1.id))
        self.assertEqual(data[0]['total_amount'], 1000.00)

    def test_order_history_schema_data(self):
        """
        Phase 12: Verify that the history response successfully includes the new 
        shipping_status, tracking_number, and a properly resolved variant_name.
        """
        self.client.login(username="user1", password="password123")
        response = self.client.get("/api/order/history")
        
        self.assertEqual(response.status_code, 200)
        data = response.json()
        order_data = data[0]
        
        # Assert Phase 11 Logistics expansions are mapped correctly
        self.assertEqual(order_data['shipping_status'], "PENDING")
        self.assertEqual(order_data['tracking_number'], "TRACK123")
        self.assertEqual(order_data['payment_status'], "PAID")
        
        # Assert Phase 12 prefetching and schema resolvers work
        self.assertEqual(len(order_data['items']), 1)
        item_data = order_data['items'][0]
        
        self.assertEqual(item_data['quantity'], 1)
        self.assertEqual(item_data['price_at_purchase'], 1000.00)
        self.assertEqual(item_data['variant_name'], str(self.variant))
