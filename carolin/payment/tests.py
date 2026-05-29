from django.test import TestCase
from django.contrib.auth import get_user_model
from unittest.mock import patch
from decimal import Decimal

from order.models import Order, OrderPaymentStatus

User = get_user_model()

class ZarinPalPaymentTests(TestCase):
    def setUp(self):
        # Scaffold an authenticated user session
        self.user = User.objects.create_user(username="testuser", password="password123")
        self.client.login(username="testuser", password="password123")
        
        # Scaffold a mock order ready for payment
        self.order = Order.objects.create(
            user=self.user,
            contact_email="customer@example.com",
            contact_phone="09123456789",
            shipping_address="123 Test St",
            total_amount=Decimal('150000.00'),
            payment_status=OrderPaymentStatus.PENDING
        )

    @patch('payment.services.requests.post')
    def test_payment_request_success(self, mock_post):
        """
        Verify that initiating a payment successfully updates the order's authority_code 
        and returns the correct payment_url.
        """
        # 1. Mock the ZarinPal API /request response
        mock_post.return_value.json.return_value = {
            "data": {
                "code": 100,
                "authority": "A00000000000000000000000000123456"
            },
            "errors": []
        }
        
        # 2. Fire the request at our Django Ninja endpoint
        response = self.client.post(
            "/api/payment/request",
            {"order_id": str(self.order.id)},
            content_type="application/json"
        )
        
        self.assertEqual(response.status_code, 200)
        data = response.json()
        
        # 3. Assert the API returned the correct success payload
        self.assertTrue(data['success'])
        self.assertEqual(
            data['payment_url'], 
            "https://www.zarinpal.com/pg/StartPay/A00000000000000000000000000123456"
        )
        
        # 4. Assert the Order model captured the authority_code successfully
        self.order.refresh_from_db()
        self.assertEqual(self.order.authority_code, "A00000000000000000000000000123456")


    @patch('payment.services.requests.post')
    def test_payment_verify_success(self, mock_post):
        """
        Verify that hitting the verify endpoint with a valid authority code flips 
        the Order status to PAID and correctly records the ZarinPal transaction_id.
        """
        # Prime the order with an authority code as if it just returned from ZarinPal
        self.order.authority_code = "A00000000000000000000000000123456"
        self.order.save()
        
        # 1. Mock the ZarinPal API /verify response (100 = success)
        mock_post.return_value.json.return_value = {
            "data": {
                "code": 100,
                "ref_id": 987654321
            },
            "errors": []
        }
        
        # 2. Fire the request at our Django Ninja verify endpoint
        response = self.client.post(
            "/api/payment/verify",
            {"authority": "A00000000000000000000000000123456"},
            content_type="application/json"
        )
        
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(data['success'])
        
        # 3. Assert the database flipped to PAID and captured the ref_id
        self.order.refresh_from_db()
        self.assertEqual(self.order.payment_status, OrderPaymentStatus.PAID)
        self.assertEqual(self.order.transaction_id, "987654321")


    @patch('payment.services.requests.post')
    def test_payment_verify_tamper_prevention(self, mock_post):
        """
        Verify that if a validation check fails (or ZarinPal returns an error status code), 
        the order is gracefully flipped to FAILED.
        """
        self.order.authority_code = "A00000000000000000000000000999999"
        self.order.save()
        
        # 1. Mock a FAILED ZarinPal response (e.g. user canceled or insufficient funds)
        mock_post.return_value.json.return_value = {
            "data": [],
            "errors": {
                "code": -51,
                "message": "Payment canceled by user"
            }
        }
        
        response = self.client.post(
            "/api/payment/verify",
            {"authority": "A00000000000000000000000000999999"},
            content_type="application/json"
        )
        
        # The HTTP call succeeds (200 OK) but the application payload indicates payment failure
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertFalse(data['success'])
        self.assertEqual(data['message'], "Payment failed or canceled.")
        
        # 2. Assert the database gracefully flipped the order to FAILED
        self.order.refresh_from_db()
        self.assertEqual(self.order.payment_status, OrderPaymentStatus.FAILED)
