# AI-ExpTracker

AI-ExpTracker is a personal finance application for recording transactions, importing bank statements, planning monthly budgets, viewing reports, and receiving controlled, data-grounded spending insights.

## Features

### Secure accounts

- Register and log in with an email and password.
- Passwords are stored as BCrypt hashes, never as plain text.
- Protected API requests use short-lived JWT bearer tokens.
- Every transaction, budget, report, and insight is isolated to the logged-in user.

### Transaction management

- Add income and expense transactions.
- Edit or delete existing records.
- Search by description or category.
- Filter by transaction type, category, and date range.
- View monthly income, expenses, and remaining balance.
- Browse transaction results in pages of 10 records.

### Bank CSV import

Upload a CSV and review every row before anything is stored.

- Displays valid and invalid rows separately.
- Invalid rows include a clear error message and are skipped.
- Supports quoted descriptions containing commas.
- Supports up to 500 transaction rows per import.
- Nothing is written to PostgreSQL until the user confirms the import.

Required columns:

```csv
date,description,amount
```

Optional columns:

```csv
category,type
```

Example:

```csv
date,description,amount,category,type
2026-08-01,Monthly salary,5200.00,Salary,INCOME
02/08/2026,Apartment rent,-1500.00,Housing,EXPENSE
2026-08-03,"Lunch, client meeting",-48.50,,
```

Accepted dates are `YYYY-MM-DD`, `DD/MM/YYYY`, and `DD-MM-YYYY`. When `type` is omitted, a negative amount becomes an expense and a positive amount becomes income.

A ready-to-use file is included at [sample-bank-transactions.csv](sample-bank-transactions.csv).

### Automatic categorisation

Selecting **Auto-detect**, or omitting the CSV category, categorises known merchant descriptions automatically.

| Merchant or description | Category |
| --- | --- |
| Grab, TNG, Rapid KL | Transport |
| McDonald's, KFC, Foodpanda | Food |
| TNB, Unifi, Maxis | Bills |
| Netflix, Spotify, GSC | Entertainment |
| Shopee, Lazada, Uniqlo | Shopping |
| AEON, Lotus's, Jaya Grocer | Groceries |
| Guardian, Watsons, pharmacy | Health |

An explicitly selected category always overrides automatic detection. Unknown merchants fall back to `Other`.

### Monthly budgets

- Set one monthly limit per expense category.
- Edit or remove a limit at any time.
- Compare each limit with actual expenses from PostgreSQL.
- View the amount and percentage used.
- See remaining money or the amount overspent.
- Statuses are **On track**, **Near limit** (80–99%), and **Over budget** (100% or more).

### Monthly reports

- Monthly income, expense, balance, and transaction totals.
- Expense summaries and percentages by category.
- Six-month income and expense trend chart.
- Month-to-month income and expense comparisons.
- Historical month selector.

### Controlled AI spending assistant

The assistant is intentionally restricted to verified application data. It does not accept arbitrary prompts or invent financial values.

It generates insights about:

- Saving rate and negative cash flow.
- Largest spending categories.
- Significant changes from the previous month.
- Categories approaching or exceeding their budgets.

Users can ask these approved questions:

- How much did I spend this month?
- What is my top spending category?
- How does this compare with last month?
- Am I staying within my budgets?
- What was my largest expense?

Answers are calculated exclusively from the authenticated user's PostgreSQL transactions and budgets.

### Tabbed interface

The top navigation separates the application into focused workspaces:

- **Overview** — monthly summary and AI assistant.
- **Transactions** — transaction management, search, filters, pagination, and CSV import.
- **Budgets** — monthly limits and budget-versus-actual progress.
- **Reports** — totals, category summaries, trends, and comparisons.

## Technology stack

- Frontend: React, TypeScript, Vite, Material UI, Axios, and Recharts
- Backend: Java 21, Spring Boot, Spring Security, Spring Data JPA, and Bean Validation
- Database: PostgreSQL 17
- Authentication: JWT and BCrypt

## Run locally without Docker

### Prerequisites

- Java 21 or newer
- Maven 3.9 or newer
- Node.js 22.12 or newer
- PostgreSQL 17 or another compatible PostgreSQL version

### 1. Create the database

```sql
CREATE USER expense_user WITH PASSWORD 'choose-a-strong-password';
CREATE DATABASE expense_analyzer OWNER expense_user;
```

### 2. Configure and start the backend

PowerShell example:

```powershell
$env:DB_URL = "jdbc:postgresql://127.0.0.1:5432/expense_analyzer"
$env:DB_USERNAME = "expense_user"
$env:DB_PASSWORD = "choose-a-strong-password"
$env:JWT_SECRET = "replace-with-a-random-secret-of-at-least-32-bytes"
$env:SERVER_PORT = "8081"

cd backend
mvn spring-boot:run
```

The health endpoint should return `UP` at `http://127.0.0.1:8081/api/health`.

### 3. Start the frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5174
```

Open `http://127.0.0.1:5174`.

If the backend uses a different port, create `frontend/.env.local`:

```env
VITE_API_PROXY_TARGET=http://127.0.0.1:8081
```

## Useful commands

```powershell
# Backend tests
cd backend
mvn test

# Frontend lint and production build
cd frontend
npm run lint
npm run build
```

## Main API routes

All routes except health, registration, and login require `Authorization: Bearer <accessToken>`.

| Method and route | Purpose |
| --- | --- |
| `POST /api/auth/register` | Create an account |
| `POST /api/auth/login` | Log in |
| `GET /api/users/me` | Read the current profile |
| `GET/POST /api/transactions` | List or create transactions |
| `PUT/DELETE /api/transactions/{id}` | Update or delete a transaction |
| `POST /api/transactions/import/preview` | Validate and preview a CSV |
| `POST /api/transactions/import` | Import confirmed rows |
| `GET/POST /api/budgets` | List or create monthly budgets |
| `PUT/DELETE /api/budgets/{id}` | Update or delete a budget |
| `GET /api/reports/monthly` | Generate a monthly report |
| `GET /api/ai/insights` | Generate grounded insights |
| `POST /api/ai/ask` | Ask an approved expense question |
| `POST /api/ai/categorize` | Preview automatic categorisation |

## Security notes

- Never commit real database passwords or JWT secrets.
- Use a unique JWT secret containing at least 32 random bytes.
- Production deployments should use HTTPS and restricted CORS origins.
- CSV previews do not persist rows; only the confirmed import endpoint writes them.