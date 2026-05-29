# Caroline Storefront - Developer Onboarding Guide

## Project Overview
Welcome to the Caroline Storefront project! This repository houses a modern, high-performance e-commerce platform designed to seamlessly handle everything from product catalogs and complex variant inventory management to a secure payment checkout flow.

## Tech Stack
Our architecture utilizes a highly decoupled full-stack ecosystem:
- **Frontend**: Next.js 14+ (App Router) with React Server Components.
- **Styling**: Tailwind CSS. Our design language strictly follows a sleek dark-theme aesthetic featuring vibrant blue (`brand-500`) highlights and interactive focus rings.
- **Backend**: Django & Django Ninja (FastAPI-like syntax for Django).
- **Database**: PostgreSQL (production) / SQLite (local development).

## Local Setup
Follow these exact terminal commands to spin up the local development environment:

### Backend (Django)
```bash
# 1. Navigate to the backend directory
cd carolin

# 2. Create and activate a Python virtual environment
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Run database migrations
python manage.py migrate

# 5. Start the Django development server
python manage.py runserver
```

### Frontend (Next.js)
```bash
# 1. Navigate to the frontend directory
cd carolin-web

# 2. Install Node modules
npm install

# 3. Start the Next.js development server
npm run dev
```

## Core Architecture
As an incoming developer, please familiarize yourself with these key architectural patterns implemented across the codebase:

1. **URL-Driven State Management**: For the product catalog (search queries, category filtering, and sorting), we rely heavily on Next.js `searchParams`. This ensures that user filter states are universally shareable, highly performant, and fully compatible with React Server Components.
2. **Role-Based Security**: All protected backend endpoints strictly enforce the `django_auth` middleware. Admin endpoints actively verify `request.user.is_staff` at the router level to prevent privilege escalation.
3. **Atomic Transactions & Inventory Locking**: To prevent critical race conditions during checkout, the order processing pipeline uses database-level row locking (`select_for_update()`) enveloped entirely within `transaction.atomic()` blocks.

## Future AI & B2B Horizons
The Caroline Storefront is built to scale far beyond simple B2C commerce. In the near future, the engineering team will be integrating:
- **Power BI Dashboards**: Direct data warehouse hooks to provide real-time sales analytics and fulfillment metrics for administrative staff.
- **Machine Learning & AutoML**: We are preparing an automated pipeline to ingest customer behavioral data. This will power personalized product recommendations, dynamic pricing models, and demand forecasting natively within the catalog.

Please keep these ultimate data trajectories in mind when designing and expanding upon the current database schemas!
