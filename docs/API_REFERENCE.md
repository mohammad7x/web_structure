# API Reference

The Caroline backend exposes a highly optimized REST API built on top of Django Ninja. 

## Catalog
- `GET /catalog/products`: Fetches active products and their variants. Supports optional filtering `?q={search}&category_slug={slug}&sort={price_asc|price_desc|newest}`.

## Authentication
- `POST /auth/register`: Creates a new user and standard `UserProfile`.
- `POST /auth/login`: Authenticates user credentials and establishes a Django session.
- `GET /auth/me`: Validates session cookie and returns authenticated user metadata.
- `GET /auth/profile`: Fetches the authenticated user's `UserProfile` (phone number, shipping address).
- `PATCH /auth/profile`: Updates the authenticated user's `UserProfile`.

## Orders & Checkout
- `POST /order/checkout`: Creates a new Order and OrderItems wrapped in an atomic database transaction. Requires valid `CheckoutIn` schema.
- `GET /order/me`: Fetches all historical orders associated with the authenticated user.
- `GET /admin/orders`: Staff-restricted endpoint. Fetches all platform orders.

## Payment
- `POST /payment/request`: Initiates a transaction with the regional gateway (e.g., ZarinPal) and returns the redirection URL.
- `GET /payment/verify`: A secure, server-to-server callback endpoint that verifies transaction status with the gateway before mutating the Order status to PAID.
