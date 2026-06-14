# Vehicle Service Management System

A full-stack web application for managing vehicle services, repairs, components, pricing, and revenue.

## Tech Stack
- **Backend**: Django 4.x + Django REST Framework
- **Frontend**: React.js + Vite + Recharts
- **Database**: PostgreSQL

## Project Structure
```
vehicle-service-mgmt/
├── backend/          # Django project
│   ├── core/         # Settings, root URLs
│   ├── components/   # Parts & services management
│   ├── vehicles/     # Vehicle tracking
│   ├── issues/       # Issue reporting & component selection
│   └── payments/     # Price calculation & revenue
└── frontend/         # React app
    └── src/
        ├── pages/    # Dashboard, Vehicles, Components, Issues, Payments
        ├── components/  # Navbar
        └── api.js    # Axios API layer
```

## Setup Instructions

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL 14+

### 1. PostgreSQL Setup
```sql
CREATE DATABASE vehicle_service_db;
CREATE USER postgres WITH PASSWORD 'postgres';
GRANT ALL PRIVILEGES ON DATABASE vehicle_service_db TO postgres;
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate       # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser   # optional
python manage.py runserver
```

Backend runs at: http://localhost:8000

**Environment variables** (optional, override defaults):
```
DB_NAME=vehicle_service_db
DB_USER=postgres
DB_PASSWORD=postgres
DB_HOST=localhost
DB_PORT=5432
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: http://localhost:5173

## Running Unit Tests
```bash
cd backend
python manage.py test
```

## API Endpoints

| Resource | Endpoint | Methods |
|---|---|---|
| Components | `/api/components/` | GET, POST, PUT, DELETE |
| Parts only | `/api/components/parts/` | GET |
| Services only | `/api/components/services/` | GET |
| Vehicles | `/api/vehicles/` | GET, POST, PUT, PATCH, DELETE |
| Issues | `/api/issues/` | GET, POST, PUT, PATCH, DELETE |
| Add component to issue | `/api/issues/{id}/add_component/` | POST |
| Calculate price | `/api/issues/{id}/calculate_price/` | GET |
| Payments | `/api/payments/` | GET, POST |
| Simulate payment | `/api/payments/{id}/simulate_payment/` | POST |
| Revenue summary | `/api/payments/summary/` | GET |
| Daily revenue | `/api/payments/revenue_daily/?days=30` | GET |
| Monthly revenue | `/api/payments/revenue_monthly/?year=2025` | GET |
| Yearly revenue | `/api/payments/revenue_yearly/` | GET |

## Features
- Component registration with purchase/repair pricing
- Vehicle tracking with owner details and status
- Issue logging with component selection (new part / repair / both)
- Automatic price calculation (parts + labor + tax)
- Simulated payment with Cash / UPI / Card options
- Revenue graphs: daily, monthly, yearly (Recharts)
- Unit tests for models, serializers, and API endpoints
