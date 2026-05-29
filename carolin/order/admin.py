from django.contrib import admin
from .models import Order, OrderItem, OrderShippingStatus

class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    # Make items strictly read-only so fulfillment staff cannot accidentally alter the cart contents
    readonly_fields = ('variant', 'quantity', 'price_at_purchase')
    can_delete = False

@admin.action(description="Mark selected orders as Shipped")
def mark_as_shipped(modeladmin, request, queryset):
    # Bulk update for fast fulfillment processing
    updated = queryset.update(shipping_status=OrderShippingStatus.SHIPPED)
    modeladmin.message_user(request, f"{updated} orders successfully marked as Shipped.")

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'contact_email', 'total_amount', 'payment_status', 'shipping_status', 'created_at')
    list_filter = ('payment_status', 'shipping_status', 'created_at')
    search_fields = ('contact_email', 'contact_phone', 'transaction_id', 'id')
    
    # Security: Lock down all financial and transactional data
    readonly_fields = ('total_amount', 'payment_status', 'authority_code', 'transaction_id', 'created_at', 'updated_at')
    
    inlines = [OrderItemInline]
    actions = [mark_as_shipped]
    
    # Group the interface logically for back-office staff
    fieldsets = (
        ('Customer Information', {
            'fields': ('user', 'contact_email', 'contact_phone', 'shipping_address')
        }),
        ('Financial Integrity (Read Only)', {
            'fields': ('total_amount', 'payment_status', 'authority_code', 'transaction_id')
        }),
        ('Fulfillment & Logistics', {
            'fields': ('shipping_status', 'tracking_number')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at')
        }),
    )
