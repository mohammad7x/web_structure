import requests
from django.conf import settings
from order.models import Order

# Mock for development - you will place the real one in your .env later
MERCHANT_ID = getattr(settings, 'ZARINPAL_MERCHANT_ID', '00000000-0000-0000-0000-000000000000')

ZP_API_REQUEST = "https://sandbox.zarinpal.com/pg/v4/payment/request.json"
ZP_API_VERIFY = "https://sandbox.zarinpal.com/pg/v4/payment/verify.json"
# The exact frontend React Route that handles the callback
CALLBACK_URL = getattr(settings, 'ZARINPAL_CALLBACK_URL', 'http://localhost:3000/payment/callback')

def request_zarinpal_payment(order: Order) -> dict:
    """
    Calls ZarinPal to request an Authority code for a specific order.
    Returns the gateway payment URL for the frontend to redirect to.
    """
    amount = int(order.total_amount) # ZarinPal expects integers (Rial/Toman)
    
    payload = {
        "merchant_id": MERCHANT_ID,
        "amount": amount,
        "callback_url": CALLBACK_URL,
        "description": f"Payment for Order {order.id}",
        "metadata": {
            "mobile": order.contact_phone,
            "email": order.contact_email
        }
    }
    
    try:
        response = requests.post(ZP_API_REQUEST, json=payload, timeout=10)
        data = response.json()
        
        if data.get('data') and data['data'].get('code') == 100:
            authority = data['data']['authority']
            # Save authority code to track it
            order.authority_code = authority
            order.save(update_fields=['authority_code'])
            return {
                "success": True, 
                "authority": authority, 
                "payment_url": f"https://sandbox.zarinpal.com/pg/StartPay/{authority}"
            }
        else:
            return {"success": False, "error": str(data.get('errors'))}
            
    except requests.exceptions.RequestException as e:
        return {"success": False, "error": str(e)}

def verify_zarinpal_payment(authority_code: str, amount: int) -> dict:
    """
    Calls ZarinPal to verify a completed payment using the Authority code.
    """
    payload = {
        "merchant_id": MERCHANT_ID,
        "amount": amount,
        "authority": authority_code
    }
    
    try:
        response = requests.post(ZP_API_VERIFY, json=payload, timeout=10)
        data = response.json()
        
        # 100 = success, 101 = already verified
        if data.get('data') and data['data'].get('code') in [100, 101]:
            ref_id = data['data']['ref_id']
            return {"success": True, "ref_id": ref_id}
        else:
            return {"success": False, "error": str(data.get('errors'))}
            
    except requests.exceptions.RequestException as e:
        return {"success": False, "error": str(e)}
