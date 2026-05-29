from ninja import Schema
from typing import Optional

class RegisterIn(Schema):
    username: str
    password: str
    email: Optional[str] = None

class LoginIn(Schema):
    username: str
    password: str

class UserOut(Schema):
    id: int
    username: str
    email: str
    first_name: str
    last_name: str
    is_staff: bool

class ProfileOut(Schema):
    username: str
    email: str
    phone_number: str
    default_shipping_address: str

class ProfileUpdateIn(Schema):
    phone_number: Optional[str] = None
    default_shipping_address: Optional[str] = None
    email: Optional[str] = None
