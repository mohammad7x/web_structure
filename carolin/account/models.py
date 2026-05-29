from django.db import models
from django.contrib.auth.models import User

class UserProfile(models.Model):
    """Extended user profile to store store-specific data."""
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    phone_number = models.CharField(max_length=20, blank=True)
    default_shipping_address = models.TextField(blank=True)
    
    def __str__(self):
        return f"{self.user.username} Profile"
