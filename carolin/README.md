# Carolin

Carolin is a modern web application designed with a strictly typed backend to ensure seamless data consumption. 

## Architectural Note

The backend API is powered by **Django Ninja** to provide strictly typed schemas and highly performant endpoints. This architecture is explicitly designed for seamless consumption by modern frontend frameworks utilizing **React 19** and **Next.js 15**.

## Operations Manual

Follow these instructions to set up the development environment, install dependencies, and run the server locally.

### 1. Local Setup

Ensure you have Python 3.10+ installed on your system. 
Clone the repository and navigate into the project directory:

```bash
git clone <https://hamgit.ir/ai-forge/carolin.git>
cd carolin
```

### 2. Activating the Virtual Environment

It is highly recommended to isolate the project dependencies using a Python virtual environment.

To create the virtual environment:
```bash
python -m venv venv
```

To activate the virtual environment (Windows):
```powershell
.\venv\Scripts\activate
```

*(On macOS/Linux, you would use `source venv/bin/activate`)*

### 3. Installing Requirements

Once the virtual environment is activated, install the required packages:

```bash
pip install -r requirements.txt
```

### 4. Database Setup (PostgreSQL)

This project requires **PostgreSQL** instead of SQLite to support robust row-level locking during checkout transactions.

1. Open **pgAdmin** or your `psql` terminal and execute the following initialization script:

    ```sql
    -- 1. Create the database
    CREATE DATABASE carolin_db;
    
    -- 2. Create the user
    CREATE USER carolin_user WITH PASSWORD 'supersecretpassword';
    
    -- 3. Apply recommended Django configuration
    ALTER ROLE carolin_user SET client_encoding TO 'utf8';
    ALTER ROLE carolin_user SET default_transaction_isolation TO 'read committed';
    ALTER ROLE carolin_user SET timezone TO 'UTC';
    
    -- 4. Grant privileges and ownership
    GRANT ALL PRIVILEGES ON DATABASE carolin_db TO carolin_user;
    ALTER DATABASE carolin_db OWNER TO carolin_user;
    ```

2. **Windows Users**: You must map the `HOST` variable in `carolin/settings.py` explicitly to the IPv4 address `'127.0.0.1'` instead of `'localhost'`. Windows often defaults `localhost` to the IPv6 loopback (`::1`), which can cause `password authentication failed` errors with default `pg_hba.conf` settings.

### 5. Running the Development Server

Before starting the server, ensure that the database is fully migrated:

```bash
python manage.py migrate
```

Start the local Django development server:

```bash
python manage.py runserver
```

You can now access the application at `http://127.0.0.1:8000/`.

## Backend Status: Complete (Milestone 1)

The backend API architecture for Neoback-v2 is officially complete. It provides a highly secure, strictly typed, and performant data layer designed expressly for seamless consumption by modern React/Next.js frontends.

**Finalized Architecture & Capabilities:**
- **API Framework**: Built on **Django Ninja** utilizing Pydantic schemas for rapid, strictly validated request/response cycles.
- **Database Engine**: Running natively on **PostgreSQL** to guarantee strict ACID compliance, row-level locking during checkout workflows, and resilient concurrent operations.
- **Authentication**: Hardened Service-Layer architecture utilizing strict **JWT Auth / Session Security** bounds to protect user states.
- **Payment Gateway**: Fully integrated **ZarinPal** REST API logic with embedded tamper prevention, verification workflows, and transaction ID logging.
- **Fulfillment Operations**: A secure back-office dashboard featuring read-only financial locks, bulk shipping tools, and `can_delete=False` data integrity protections.
- **Optimization Strategy**: Aggressive use of `prefetch_related` across both the Catalog and Order History endpoints to completely eliminate N+1 database inefficiencies.

## Core System Features & Architecture

### 1. Service-Layer OTP Authentication
The authentication suite is powered by **Django Ninja** using custom **Pydantic schemas** for request and response validation.
- **OTP Generation & Lifespan**: Generates a random 6-digit code with a strict **2-minute expiration** window.
- **Flow Pattern**: Implements a strict Service-Layer architecture (`account/services.py`), decoupling business logic from HTTP handlers.

### 2. Strict Session Security
The application is hardened using a custom security middleware (`account.middleware.StrictSessionMiddleware`) combined with tailored Django session settings:
- **Strict 5-Minute Window**: Sessions are limited to **300 seconds** maximum. Inactivity beyond this window triggers automatic logouts.
- **No sliding window**: Timeout does not refresh on every request to prevent indefinite persistence.
- **Browser-Close Expiry**: Session cookies expire immediately when the browser is closed.
- **Hardened Cookies**: Utilizes `HttpOnly` and `SameSite='Strict'` flags to mitigate XSS and CSRF vectors.
- **Session Flushing**: Manual or automatic logout completely flushes and clears the session registry.

### 3. Hierarchical Threaded Comments
A fully threaded comment section is hosted exclusively on the **Contact Us** page (`/contact/`):
- Powered by a self-referential `Comment` database model.
- Supports parent-child nested comment threads.
- Requires user authentication to post.

### 4. Simplified Routing Environment
The application is strictly **English-only**. All legacy multi-language configurations, translation directories (`locale/`), and `i18n_patterns` URL prefixes have been purged to guarantee clean routing and improved performance.

### 5. Product Catalog & E-Commerce Core
- **Catalog Models**: Hierarchical Categories, Products, and ProductVariants utilizing `JSONField` for dynamic attributes.
- **Service-Layer API**: Exposed via Django Ninja, heavily utilizing `prefetch_related` to eliminate N+1 query inefficiencies when nesting deeply related items.

### 6. Shopping Cart Engine
- **Session Management**: Supports both authenticated users and anonymous visitors via Django `session_key`.
- **Security**: Utilizes UUIDs as primary keys to prevent cart enumeration.
- **Integrity**: Enforces `unique_together` constraints on the CartItem, automatically incrementing quantities for duplicate variant additions instead of generating redundant rows.

### 7. Checkout & Order Processing
- **Price Snapshots**: `OrderItem` models capture a permanent `price_at_purchase` snapshot to lock in historical totals against future catalog price fluctuations.
- **Safe Archival**: Designed using `SET_NULL` constraints so deleting products or users never damages the integrity of historical financial records.
- **Service-Layer Transaction**: Checkouts are handled cleanly through a `process_checkout` service that automatically validates carts, writes the order, and purges the consumed session basket.

---

## Testing & Quality Assurance

To verify backend models, comment nesting structures, and OTP expiration lifespans, run the custom verification test suite:

```bash
python scripts/test_app.py
```

---

## Troubleshooting & Operations Tips

- **Port Already in Use**: If port `8000` is occupied, launch the server on an alternate port:
  ```bash
  python manage.py runserver 8001
  ```
- **Database Access Errors / Locks**: If database operations or migrations encounter locks, run sync commands:
  ```bash
  python manage.py migrate --run-syncdb
  ```
- **Static Assets Not Loading**: Compile administrative and structural styles:
  ```bash
  python manage.py collectstatic --noinput
  ```

