# 🛍️ Caroline Storefront

A premium, high-performance, and secure e-commerce platform built with **Next.js**, **Django**, and **PostgreSQL**. Engineered to handle complex variant inventories, dynamic catalog filtering, and secure end-to-end checkout flows with zero friction.

---

## 🚀 Key Features

*   **Premium Sleek UX**: Fully responsive, vibrant dark-themed storefront powered by Tailwind CSS.
*   **High-Performance Backend**: Highly efficient REST API utilizing Django Ninja for minimal latency and automatic OpenAPI/Swagger documentation.
*   **Robust Inventory Control**: Advanced multi-attribute product variants (e.g., sizes, colors, dynamic pricing) with concurrency protections against double-booking.
*   **Secure Payment Flow**: Seamless integration with ZarinPal payment gateway, CSRF validation, and transaction-safe order execution.
*   **Developer Friendly**: Clean separation of concerns with a backend directory (`carolin`) and frontend directory (`carolin-web`).

---

## 🛠️ Technology Stack

*   **Frontend**: Next.js 14+ (App Router), React 18, Tailwind CSS, TypeScript
*   **Backend**: Django 5+, Django Ninja, Pydantic, PostgreSQL
*   **Integrations**: ZarinPal Payment Sandbox/Production APIs

---

## 📂 Project Directory Structure

```text
web-structure/
├── carolin/            # Django API Backend
│   ├── account/        # User accounts, auth & session middleware
│   ├── home/           # Backend-rendered templates & home components
│   └── manage.py       # Django CLI administration entry point
│
├── carolin-web/        # Next.js SPA Storefront
│   ├── src/            # Frontend application logic & pages
│   └── public/         # Shared visual assets
│
└── docs/               # Platform Engineering Guides
    ├── DEVELOPER_ONBOARDING.md     # Complete step-by-step developer onboarding
    ├── ARCHITECTURE_DECISIONS.md   # Record of core architecture designs
    ├── API_REFERENCE.md            # Backend API request/response structures
    └── ADMIN_GUIDE.md              # Management dashboard configuration
```

---

## ⚙️ Quick Start Guide

### 1. Run the Backend (Django)
Navigate to the backend folder and launch the Django API service:
```powershell
cd carolin
# Set up virtual environment and install dependencies
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt

# Run migrations and boot up the server
python manage.py migrate
python manage.py runserver
```
*   **API Live at**: `http://localhost:8000`
*   **Swagger API Docs**: `http://localhost:8000/api/docs`

### 2. Run the Frontend (Next.js)
Navigate to the frontend folder and run the Next.js development server:
```powershell
cd carolin-web
# Install Node dependencies
npm install

# Start the dev environment
npm run dev
```
*   **Frontend Live at**: `http://localhost:3000`

---

## 📖 Engineering Documentation

Comprehensive project guides are located in the [docs](file:///d:/Project/web%20structure/docs) directory:
*   📚 **[Developer Onboarding & Setup](docs/DEVELOPER_ONBOARDING.md)**
*   🏗️ **[Architecture & Design Decisions](docs/ARCHITECTURE_DECISIONS.md)**
*   🔌 **[API Schema & Endpoint Reference](docs/API_REFERENCE.md)**
*   ⚙️ **[Admin Management Dashboard Guide](docs/ADMIN_GUIDE.md)**
*   📌 **[About Jira & Workflow (KAN-29)](docs/KAN-29_About_Jira.md)**

---

## 📌 Jira & Git Workflow

All commits in this project are tracked via Jira. To ensure your changes are linked to the correct Jira issue, you **must** include the Jira issue key at the beginning of your commit message. 

Example: `git commit -m "KAN-29: Add documentation for Jira workflow"`

---
Developed and maintained with 💻 by the **Caroline Engineering Team**.


