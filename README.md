OVERVIEW
LEDGR is a personal budget and expense tracker built with MongoDB, Express, React, and Node.js. The application helps users manage their finances by setting monthly budget limits, recording expenses, filtering and editing transactions, and importing or exporting financial records without connecting a bank account.
The application also supports CSV exports, CSV imports, and JSON backups. Users can select specific date and time ranges when exporting transactions and filter records by category.
PROJECT LINKS
Deployed Application:
https://ledger-ledgr10.vercel.app
GitHub Repository:
https://github.com/osaldana1/LedgeR
Backend API:
https://ledgr-server-gltg.onrender.com

SETUP INSTRUCTIONS
1. Install Node.js and npm on your computer.
2. Download or clone the LEDGR repository from GitHub.
3. Open the project folder in a terminal.
4. Install the project dependencies by running:
npm run install:all
5. Install and start MongoDB 8.0 locally, or configure a MongoDB Atlas database.
6. Create a file named .env inside the server folder.
7. Add the following environment variables to the server/.env file:
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/ledgr
JWT_SECRET=your_private_secret_key
JWT_EXPIRES_IN=1d
CLIENT_ORIGIN=http://localhost:5173

Replace the JWT_SECRET placeholder with a private random secret. If using MongoDB Atlas, replace the local MongoDB connection string with your Atlas connection string.
Never upload private environment variables or database passwords to GitHub.

8. Start the application from the main project folder by running:
npm run dev

9. Open the frontend in a browser:
http://localhost:5173
API DOCUMENTATION
Authentication

POST /api/auth/register
Creates a new user account and returns an authentication token.

POST /api/auth/login
Authenticates an existing user and returns an authentication token.
Protected API routes require a valid authentication token in the request header.
Authorization: Bearer TOKEN
Transactions

GET /api/transactions
Retrieves the user's transactions. Supports filtering by month, category, and keyword.
POST /api/transactions
Creates a new expense transaction.
PUT /api/transactions/:id
Updates an existing transaction.
DELETE /api/transactions/:id
Deletes an existing transaction.

Budgets
GET /api/budgets
Retrieves the user's budget information.
PUT /api/budgets
Updates the user's monthly budget settings.
IMPORT AND EXPORT

The application allows users to export transaction records as CSV files or create JSON backups.
CSV imports require the following fields:
title
amount
category
date
The notes field is optional.

Users can select a date and time range and filter transactions by category when exporting records. CSV imports support up to 500 records per import. JSON backups can also be used to restore supported application data.
USER ROLES AND WORKFLOWS

Visitor
A visitor can access the login and registration pages. Visitors must create an account or sign in before accessing personal financial information.
Signed-In User
A signed-in user can access the dashboard, manage transactions, set monthly budgets, and use import and export features.
Dashboard Workflow
The dashboard displays the user's monthly budget, total expenses, and remaining budget. Users can enter new expenses and update their monthly budget.
Transactions Workflow
The transactions page displays saved expenses. Users can search, filter, edit, and delete transactions.
Import and Export Workflow
The import and export page allows users to download CSV transaction records, create JSON backups, and import supported files. Users can select date and time ranges and filter exported records by category.

ACCESSIBILITY
LEDGR was developed with accessibility considerations based on the U.S. Department of Justice guidance for web accessibility.
The application includes a skip-to-main-content link, organized navigation, clearly labeled sections, and structured forms. These features are intended to make the application easier to navigate and understand.
Accessibility considerations include keyboard navigation, readable content, and compatibility with assistive technologies. The application should be tested with different browsers and assistive technologies to identify any remaining accessibility issues.

Accessibility Reference:
https://www.ada.gov/resources/web-guidance/

TECHNOLOGIES USED
MongoDB
Express.js
React
Node.js
Vite
Axios
JSON Web Tokens
CSV Import and Export
JSON Backup and Restore
Render
Vercel
MongoDB Atlas

PROJECT PURPOSE
LEDGR was created to provide a simple and accessible way for individuals to manage personal finances without requiring a connection to a bank account.
The project is intended to help students, beginners, and older adults understand their spending habits, organize expenses, and manage monthly budgets through a straightforward web application.
COURSE
COSC-3351
Project Name: LEDGR
