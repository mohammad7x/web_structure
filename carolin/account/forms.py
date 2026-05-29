from django import forms
from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
import re


class UserRegistrationForm(forms.Form):
    username = forms.CharField(
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Choose a username'}))
    password = forms.CharField(
        label='Password',
        widget=forms.PasswordInput(attrs={'class': 'form-control', 'placeholder': 'Create a password'}))
    email = forms.EmailField(widget=forms.EmailInput(
        attrs={'class': 'form-control', 'placeholder': 'Enter your email'}), required=False)
    phone_number = forms.CharField(
        max_length=15,
        widget=forms.TextInput(attrs={
            'class': 'form-control',
            'placeholder': '+1234567890'
        })
    )

    def clean_email(self):
        email = self.cleaned_data['email']
        user = User.objects.filter(email=email).exists()
        if user:
            raise ValidationError('This email already exists!')
        return email

    def clean_phone_number(self):
        phone = self.cleaned_data['phone_number']
        # Basic phone validation (adjust regex as needed)
        if not re.match(r'^\+?1?\d{9,15}$', phone):
            raise ValidationError('Enter a valid phone number')
        # Check if phone already exists
        from .models import UserProfile
        if UserProfile.objects.filter(phone_number=phone).exists():
            raise ValidationError('This phone number is already registered!')
        return phone


class UserLoginForm(forms.Form):
    username = forms.CharField(widget=forms.TextInput(attrs={'class':'form-control'}))
    password = forms.CharField(widget=forms.PasswordInput(attrs={'class':'form-control'}))


class PhoneNumberForm(forms.Form):
    phone_number = forms.CharField(
        max_length=15,
        widget=forms.TextInput(attrs={
            'class': 'form-control',
            'placeholder': 'Enter your phone number'
        })
    )

    def clean_phone_number(self):
        phone = self.cleaned_data['phone_number']
        # Basic phone validation (adjust regex as needed)
        if not re.match(r'^\+?1?\d{9,15}$', phone):
            raise ValidationError('Enter a valid phone number')
        return phone


class ForgotPasswordForm(forms.Form):
    """Form for password reset request"""
    phone_number = forms.CharField(
        max_length=15,
        widget=forms.TextInput(attrs={
            'class': 'form-control',
            'placeholder': 'Enter your registered phone number'
        })
    )
    
    def clean_phone_number(self):
        phone = self.cleaned_data['phone_number']
        if not re.match(r'^\+?1?\d{9,15}$', phone):
            raise ValidationError('Enter a valid phone number')
        return phone


class ResetPasswordForm(forms.Form):
    """Form for setting new password after OTP verification"""
    new_password = forms.CharField(
        widget=forms.PasswordInput(attrs={
            'class': 'form-control',
            'placeholder': 'Enter new password'
        })
    )
    confirm_password = forms.CharField(
        widget=forms.PasswordInput(attrs={
            'class': 'form-control',
            'placeholder': 'Confirm new password'
        })
    )
    
    def clean(self):
        cleaned_data = super().clean()
        new_password = cleaned_data.get('new_password')
        confirm_password = cleaned_data.get('confirm_password')
        
        if new_password and confirm_password and new_password != confirm_password:
            raise ValidationError('Passwords do not match')
        
        return cleaned_data


class OTPVerificationForm(forms.Form):
    otp_code = forms.CharField(
        max_length=6,
        min_length=6,
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Enter 6-digit OTP'})
    )


class OTPLoginForm(forms.Form):
    """Form for OTP-based login"""
    phone_number = forms.CharField(
        max_length=15,
        widget=forms.TextInput(attrs={
            'class': 'form-control',
            'placeholder': 'Enter your phone number',
            'id': 'phone_number'
        })
    )
    otp_code = forms.CharField(
        max_length=6,
        min_length=6,
        required=False,
        widget=forms.TextInput(attrs={
            'class': 'form-control',
            'placeholder': 'Enter 6-digit OTP',
            'id': 'otp_code'
        })
    )
    
    def clean_phone_number(self):
        phone = self.cleaned_data['phone_number']
        if not re.match(r'^\+?1?\d{9,15}$', phone):
            raise ValidationError('Enter a valid phone number')
        return phone
