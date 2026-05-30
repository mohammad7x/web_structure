# Caroline Storefront: Engineering Roadmap

**Document Overview:** This document outlines the upcoming engineering phases (29 - 36) for the Caroline Storefront project. It is intended for the development team and can be directly imported into Jira, Linear, Trello, or Notion. It combines high-level objectives with specific technical context from our current Django/Next.js architecture.

---

## 📌 Core Stabilization (Immediate Next Steps)

### Phase 29: Inventory Management & Stock Concurrency

**Objective:** Prevent race conditions and overselling using database-level row locking.

* **Backend (Django):**
  * *Status:* **Partially Completed ✅** 
  * `stock_quantity` already exists on the `ProductVariant` model.
  * `select_for_update()` is successfully implemented inside the `transaction.atomic()` block in `order/services.py` during checkout.
  * *Next Action:* Write unit tests to explicitly simulate concurrent checkout requests and ensure row-locking behaves as expected.

* **Frontend (Next.js):**
  * *Status:* **Pending ⏳**
  * *Next Action:* Expose `stock_quantity` levels in the product UI components.
  * *Next Action:* Disable the "Add to Cart" button and render an "Out of Stock" badge when `stock_quantity === 0`.
  * *Technical Note:* Utilize the `Badge` component classes (`badge-error`) from `globals.css` for the "Out of Stock" indicator.

### Phase 30: Multi-Attribute Variant Matrix

**Objective:** Upgrade the linear variant system to support complex combinations (e.g., Color + Size).

* **Backend (Django):**
  * Migrate the existing unstructured `attributes` field on `ProductVariant` to a formal relational multi-attribute schema (e.g., create `Attribute` and `AttributeValue` models linked to variants).
  * Update the `catalog` API schemas in Django Ninja to serialize these attributes cleanly.

* **Frontend (Next.js):**
  * Build an interactive matrix selector on the Product Detail Page.
  * When a user clicks a specific combination (e.g., Color and Size), the UI must dynamically swap the displayed price (using `price_override`), image, and `stock_quantity`.

---

## 📌 Customer Experience & Retention

### Phase 31: Product Reviews & Ratings

**Objective:** Build social proof and trust through verified customer feedback.

* **Backend (Django):**
  * Create a `Review` model (1-5 stars, text content, timestamps) linked to `Product` and `User`.
  * Enforce a permission check in the API: Only allow users who have successfully purchased a specific product to leave a review.
  * *Technical Note:* Verify purchase by querying `Order.objects.filter(user=user, items__variant__product=product, payment_status='PAID').exists()`.

* **Frontend (Next.js):**
  * Implement a 5-star rating visualizer component.
  * Build a review submission form on the Product Detail Page, protected by the `useAuth()` context.

### Phase 32: Wishlist & Saved Items

**Objective:** Allow users to save products for later, increasing return-visitor conversion.

* **Backend (Django):**
  * Create a `Wishlist` model (Many-to-Many relationship between `User` and `Product`).
  * Create simple CRUD endpoints using Django Ninja (`GET /api/wishlist`, `POST /api/wishlist/toggle`).

* **Frontend (Next.js):**
  * Add an interactive heart icon to the `ProductCard` component.
  * Create a dedicated `/account/wishlist` dashboard within the user profile section.

---

## 📌 Enterprise Operations

### Phase 33: Asynchronous Email & Notification System

**Objective:** Decouple slow email operations from the main HTTP request cycle to keep the UI lightning fast.

* **Backend (Django):**
  * Integrate `Celery` and `Redis` as a message broker.
  * Write background tasks to fire off order confirmation emails (upon successful ZarinPal verification), shipping updates, and welcome emails.
  * Configure an SMTP backend or a transactional provider like SendGrid.

### Phase 34: Caching & Search Optimization

**Objective:** Prepare the database for high-traffic events (e.g., Black Friday) by reducing direct query loads.

* **Backend (Django):**
  * Implement Django's cache framework with Redis for the `GET /api/catalog/products` endpoints.
  * Upgrade the standard Django ORM `Q` object search in `catalog/services.py` to utilize PostgreSQL Full-Text Search vectors for better relevance and typo tolerance.

* **Frontend (Next.js):**
  * Implement Incremental Static Regeneration (ISR) or aggressive caching for product pages in Next.js App Router to serve them instantly from edge nodes.

---

## 📌 Production & Future Horizons

### Phase 35: DevOps, CI/CD & Deployment

**Objective:** Containerize the application and automate the deployment pipeline.

* **Infrastructure:**
  * Write `Dockerfile` and `docker-compose.yml` for the Django backend, PostgreSQL database, and Redis cache.
  * Set up GitHub Actions to run automated tests (pytest for Django / Jest for Next.js) on every Pull Request.
  * Deploy the Next.js frontend to Vercel/Netlify, and the Django backend to AWS/Heroku/DigitalOcean.

### Phase 36: B2B Management Panel & AI Integration (The Summit)

**Objective:** Evolve the internal admin dashboard into a comprehensive B2B analytics platform.

* **Analytics:** 
  * Embed Power BI dashboards directly into a secure `/admin/b2b` route to visualize sales velocity, regional heatmaps, and user demographics.
* **Machine Learning:** 
  * Develop an AutoML pipeline that reads historical `Order` data to forecast inventory needs and suggest dynamic pricing adjustments. 
  * Expose these AI recommendations to staff users within the Next.js control room.

---

### 🤝 Technical Lead Handoff Notes

> [!IMPORTANT]
> **Security First**
> Never trust the client. All pricing calculations, stock validations, and status updates must happen on the server. Do not rely on frontend totals for the payment gateway.

> [!NOTE]
> **Codebase Philosophy**
> We rely on URL-driven state management in the frontend and strictly enforced `django_auth` role checks in the backend for protected endpoints. All API clients must use the centralized `api.ts` utility which now automatically handles CSRF verification.

> [!TIP]
> **Design Theme & Aesthetics**
> All new UI components must adhere to the dark-theme aesthetic, utilizing the `bg-surface` and `border-surface-border` Tailwind classes with `brand-500` for interactive focus rings. Keep the UI rich, dynamic, and premium.
