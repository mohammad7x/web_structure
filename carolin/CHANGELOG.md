# Changelog

All notable structural decisions and logic updates to the Carolin project will be documented in this registry.

## [2026-05-28]

### Added
- **Phase 12**: Customer Order History API.
  - Developed a secure, read-only `/api/order/history` endpoint utilizing Django Ninja's strictly typed schemas.
  - Enforced strict queryset isolation (`user=request.user`) to guarantee customer data privacy.
  - Eliminated N+1 query bottlenecks via deep `prefetch_related('items', 'items__variant')` optimizations.
  - Engineered a `resolve_variant_name` static method to gracefully serialize archived or deleted product relations.
- **Phase 11**: Fulfillment & Logistics Dashboard.
  - Transformed the default Django admin into a highly secure back-office fulfillment center.
  - Expanded the `Order` model to include decoupled `shipping_status` and `tracking_number` fields.
  - Implemented strict architectural safeguards: locked down all financial data as `readonly_fields` and enforced `can_delete = False` on inline order items to prevent staff-induced data corruption.
  - Deployed a custom bulk-admin action to rapidly mark selected orders as Shipped.
- **Phase 10**: ZarinPal Payment Integration & Testing.
  - Deployed the ZarinPal connection layer (`payment/services.py`) with fully typed Django Ninja `/request` and `/verify` endpoints.
  - Engineered a comprehensive `unittest.mock.patch` test suite to rigorously validate payment state transitions and tamper-prevention logic locally.
- **Phase 9.5**: Backend Hardening & API Consistency.
  - Implemented row-level locking via `select_for_update()` in the checkout service (`order/services.py`) to prevent concurrent inventory race conditions.
  - Hardened `add_item_to_cart` logic (`cart/services.py`) to validate variant stock boundaries before saving, failing fast with a `ValidationError` to prevent HTTP 500 crashes.
  - Standardized error schemas across Django Ninja endpoints, replacing manual auth checks with `ninja.security.django_auth` and explicitly defining the `MessageSchema` for HTTP 400 responses.
- **Phase 9**: Database Engine Migration.
  - Successfully migrated the local development environment from SQLite to PostgreSQL to support strict ACID compliance and concurrent write operations.
  - Updated `settings.py` with custom `carolin_user` credentials and strictly bound the host to IPv4 (`127.0.0.1`) to resolve Windows IPv6 authentication conflicts.

## [2025-11-20]

### Added
- Implemented **Strict Session Security** to enforce high-security environments:
  - Added custom `StrictSessionMiddleware` in `account/middleware.py` to audit session lifespans on every request.
  - Set `SESSION_COOKIE_AGE = 300` to automatically expire user sessions after 5 minutes.
  - Configured `SESSION_EXPIRE_AT_BROWSER_CLOSE = True`, `SESSION_COOKIE_HTTPONLY = True`, and `SESSION_COOKIE_SAMESITE = 'Strict'`.
  - Hardened standard and OTP logouts to completely flush session tokens.

## [2025-08-15]

### Removed
- **Bilingual & i18n Feature Set**: Purged all multi-language assets and Persian language support files.
  - Deleted the `locale/` translation folder.
  - Removed `LocaleMiddleware` and custom RTL styling.
  - Restructured routing patterns in `carolin/urls.py` to eliminate language prefixes and utilize clean, prefix-free URLs.

## [2025-06-10]

### Added
- Implemented a self-referential nested **Comment System** associated with the `/contact/` endpoint.
- Developed a 2-step OTP registration and verification flow with an integrated 2-minute expiration countdown timer.
- Created `test_app.py` for comprehensive local verification of core models and verification loops.

## [2026-05-23]

### Added
- **Phase 8.5**: Order Processing API (Django Ninja `schemas.py`, `services.py`, `api.py`). Implemented `process_checkout` logic for cart-to-order conversion and snapshot pricing.
- **Phase 8**: Checkout & Order Models (`order` app). Introduced `Order` and `OrderItem` models utilizing UUIDs, TextChoices, and critical historical price snapshot fields.
- **Phase 7.5**: Shopping Cart Engine testing logic in `scripts/test_app.py`.
- **Phase 7**: Shopping Cart Engine API (Django Ninja `schemas.py`, `services.py`, `api.py`). Exposed `/api/cart/` endpoints.
- **Phase 6.5**: Cart Admin Dashboard featuring `CartAdmin` and pristine `CartItemInline` (`extra = 0`).
- **Phase 6**: Shopping Cart Engine Data Models (`cart` app). Implemented `Cart` and `CartItem` models with UUID support and `unique_together` variant protections.
- **Phase 5**: Catalog API implemented utilizing Ninja routing and robust `prefetch_related` service queries to prevent N+1 issues.
- **Phase 4**: Product Catalog data models (Category, Product, ProductVariant) utilizing `JSONField` for attributes.
- Installed and configured `django-ninja` as the new API framework to support strictly typed schemas.
- Established the `carolin` configuration root (including `settings.py`, `urls.py`, `wsgi.py`, and `asgi.py`) to resolve previous environment instability.
- Registered a base `NinjaAPI` instance for future endpoint development.
- **Phase 3 (API Refactor)**: Replaced legacy authentication with a strict Service-Layer pattern.
  - Implemented `account/schemas.py` using Pydantic for rigid request/response validation.
  - Implemented `account/services.py` to decouple business logic (OTP generation, validation, user retrieval).
  - Implemented `account/api.py` with Django Ninja `@api.post` endpoints (`/send-otp`, `/verify-otp`).

### Removed
- Safely removed `djangorestframework` and `drf-spectacular` from the environment and settings.
- Commented out legacy DRF logic and serializers in the `account` app to ensure a clean slate for the new architecture.
