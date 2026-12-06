# LEDGR

## Overview
LEDGR is a personal budget and expense tracker built with MongoDB, Express, React, and Node.js. Users can set a monthly budget limit, log expenses, filter and edit past transactions, and import or export CSV files without linking a bank account.

## Setup Instructions
1. Install dependencies:
   ```bash
   npm run install:all
   ```
2. Start MongoDB 8.0 locally (`127.0.0.1:27017`).
3. Create `server/.env` from `server/.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/ledgr
   JWT_SECRET= your_secret_key_here
   JWT_EXPIRES_IN=1d
   CLIENT_ORIGIN=http://localhost:5173
   ```
4. Run the app:
   ```bash
   npm run dev
   ```

## API Documentation
Protected routes require `Authorization: Bearer <token>`.

Auth:
  * `POST /api/auth/register` — Register a user and get a JWT
  * `POST /api/auth/login` — Sign in and get a JWT
* **Transactions:**
  * `GET /api/transactions` — List/filter user expenses (`month`, `category`, `keyword`)
  * `POST /api/transactions` — Add a new expense
  * `PUT /api/transactions/:id` — Edit an expense
  * `DELETE /api/transactions/:id` — Delete an expense
* Budgets:
  * `GET /api/budgets` — Get monthly budget and spending summary
  * `PUT /api/budgets` — Update monthly budget limit or category caps

## User Roles & Workflows

### Roles
* Visitor: Can view login/register pages; redirected from protected pages.
* Signed-In User: Accesses only their own budget, transactions, and CSV tools.

### Workflows
* Sign Up / Log In: Create an account or sign in to save a JWT token in `localStorage`.
* Track Budget & Expenses (`/dashboard`): Set a monthly budget limit, add an expense, and see total spent and remaining funds update right away.
* Manage History (`/transactions`): Filter transactions, edit details, or delete entries.
* CSV Import / Export (`/import-export`): Upload expenses from a CSV file or download your ledger as a CSV.
