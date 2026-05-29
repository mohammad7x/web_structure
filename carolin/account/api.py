from ninja import Router
from django.contrib.auth.models import User
from django.contrib.auth import authenticate, login, logout
from ninja.errors import HttpError
from ninja.security import django_auth
from .models import UserProfile
from .schemas import RegisterIn, LoginIn, ProfileOut, ProfileUpdateIn, UserOut

router = Router(tags=["Authentication"])

@router.post("/register")
def register_user(request, payload: RegisterIn):
    if User.objects.filter(username=payload.username).exists():
        raise HttpError(400, "Username already exists")
        
    user = User.objects.create_user(
        username=payload.username,
        password=payload.password,
        email=payload.email or ""
    )
    UserProfile.objects.create(user=user)
    
    # Automatically log them in after registration
    login(request, user)
    return {"success": True, "message": "User registered and logged in successfully"}

@router.post("/login", response=UserOut)
def login_user(request, payload: LoginIn):
    user = authenticate(request, username=payload.username, password=payload.password)
    if user is not None:
        login(request, user)
        return user
    else:
        raise HttpError(401, "Invalid credentials")

@router.get("/me", response=UserOut, auth=django_auth)
def get_me(request):
    return request.user

@router.post("/logout", auth=django_auth)
def logout_user(request):
    logout(request)
    return {"success": True, "message": "Logged out successfully"}

@router.get("/profile", response=ProfileOut, auth=django_auth)
def get_profile(request):
    user = request.user
    profile, _ = UserProfile.objects.get_or_create(user=user)
    
    return {
        "username": user.username,
        "email": user.email,
        "phone_number": profile.phone_number,
        "default_shipping_address": profile.default_shipping_address
    }

@router.patch("/profile", response=ProfileOut, auth=django_auth)
def update_profile(request, payload: ProfileUpdateIn):
    user = request.user
    profile, _ = UserProfile.objects.get_or_create(user=user)
    
    if payload.email is not None:
        user.email = payload.email
        user.save(update_fields=['email'])
        
    if payload.phone_number is not None:
        profile.phone_number = payload.phone_number
        
    if payload.default_shipping_address is not None:
        profile.default_shipping_address = payload.default_shipping_address
        
    profile.save()
    
    return {
        "username": user.username,
        "email": user.email,
        "phone_number": profile.phone_number,
        "default_shipping_address": profile.default_shipping_address
    }
