# pyrefly: ignore [missing-import]
from django.contrib import admin
# pyrefly: ignore [missing-import]
from django.urls import path, include
# pyrefly: ignore [missing-import]
from ninja import NinjaAPI

api = NinjaAPI(
    title="Carolin API",
    description="API built with Django Ninja",
    version="1.0.0"
)

# API endpoints
api.add_router("/auth/", "account.api.router")
api.add_router("/catalog/", "catalog.api.router")
api.add_router("/cart/", "cart.api.router")
api.add_router("/order/", "order.api.router")
api.add_router("/payment/", "payment.api.router")

urlpatterns = [
    path('admin/', admin.site.urls),
    path('account/', include('account.urls')),
    path('', include('home.urls')),
    
    # Ninja API routes
    path('api/', api.urls),
]
