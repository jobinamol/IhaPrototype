# IHA Call Center Automation System

Full-stack demo prototype for AI-powered call center automation.

## Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | Angular 22 + PrimeNG |
| Backend | ASP.NET Core Web API (.NET 10) |
| Database | PostgreSQL |
| Auth | JWT + Role-Based Access Control |

## Demo Accounts

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | Admin@123 |
| Supervisor | supervisor | Supervisor@123 |
| Agent | agent | Agent@123 |

## Project Structure

```
IHAProtottypa/
├── backend/IhaCallCenter.Api/     # ASP.NET Core Web API
├── frontend/iha-call-center/      # Angular + PrimeNG SPA
└── database/scripts/              # PostgreSQL schema & seed scripts
```

## Prerequisites

- .NET SDK 10+
- Node.js 20+
- PostgreSQL 14+

## Database Setup

1. Update connection string in `backend/IhaCallCenter.Api/appsettings.json` if needed.
2. Option A — let the API auto-create and seed on first run (EF Core `EnsureCreated`).
3. Option B — run SQL scripts manually:

```bash
psql -U postgres -f database/scripts/001_create_schema.sql
psql -U postgres -f database/scripts/002_seed_data.sql
```

Default connection: `Host=localhost;Port=5432;Database=iha_callcenter;Username=postgres;Password=postgres`

## Run Backend

```bash
cd backend/IhaCallCenter.Api
dotnet run
```

API: http://localhost:5080

## Run Frontend

```bash
cd frontend/iha-call-center
npm start
```

App: http://localhost:4200

## Modules

1. **Login** — JWT authentication, role-based menu
2. **Unified Customer Platform** — customer list & 360° view
3. **Agent Dashboard** — KPI cards, live call queue
4. **Incoming Call Popup** — simulate call with auto lookup
5. **Agent Assist Console** — AI summary, orders, notes, outcome
6. **Customer 360** — Profile, Orders, Call History, Notes tabs
7. **Supervisor Dashboard** — metrics, charts, agent performance
8. **Admin Panel** — user management, Shopify/Xtend/AI settings
9. **Call Logging** — all calls stored in `CallLogs` table

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | Login |
| GET | /api/customers | List customers |
| GET | /api/customers/{id} | Customer 360 |
| GET | /api/customers/lookup/{phone} | Phone lookup |
| GET | /api/dashboard/agent | Agent dashboard |
| GET | /api/dashboard/supervisor | Supervisor dashboard |
| POST | /api/calls/simulate | Simulate incoming call |
| POST | /api/calllogs | Save call log |
| GET/POST | /api/users | User management (Admin) |
| GET/PUT | /api/settings/{category} | System settings (Admin) |
