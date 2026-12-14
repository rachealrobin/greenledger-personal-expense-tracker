# GreenLedger — Personal Expense Tracker (MERN Stack)

A clean, beginner-friendly **Personal Expense Tracker Web Application** built with the **MERN Stack** (**M**ongoDB, **E**xpress.js, **R**eact.js, **N**ode.js). Designed as a student capstone project, it lets users register securely, track daily income and expenses, categorize spending, filter transaction history, and view monthly financial reports with interactive charts.

---

## Features

- **User Authentication**:
  - Register with name, email, and password (hashed using `bcryptjs`).
  - Log in and log out using JSON Web Tokens (`JWT`).
  - Strict data isolation: every user only sees and manages their own transactions.
- **Dashboard Overview**:
  - Total Income, Total Expenses, Current Balance, and Monthly Expense Summary cards.
  - Recent Transactions list.
  - Expense breakdown by category with percentage progress bars.
- **Transaction Management (Full CRUD)**:
  - Add Income or Expense transactions with title, amount, category, date, and optional description.
  - Predefined expense categories: **Food, Shopping, Transportation, Education, Entertainment, Healthcare, Bills, Other** (plus income categories: **Salary, Freelance, Business, Investments, Gift, Other**).
  - Edit and delete existing transactions with instant feedback alerts.
- **Transaction History**:
  - Search by transaction title.
  - Filter by type (`Income` / `Expense`) and category.
  - Sort by date (newest/oldest) or amount (high/low).
- **Reports & Analytics**:
  - Monthly Income, Expenses, Net Savings, and Savings Rate snapshot.
  - **Pie Chart** for expense breakdown by category (monthly or all-time).
  - **Bar Chart** comparing monthly income vs. expenses using Chart.js.

---

## Technology Stack

- **Frontend**: React.js (JavaScript), React Router, Axios, Chart.js (`react-chartjs-2`), Lucide React Icons, Custom CSS
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: `jsonwebtoken` (JWT) and `bcryptjs`

---

## Project Folder Structure

```text
personal expense tracker/
├── .env.example
├── README.md
├── client/                     # React Frontend (Vite)
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── components/         # Reusable UI components (Sidebar, Forms, Tables, Cards)
│       ├── context/            # AuthContext for login state & token management
│       ├── pages/              # Login, Register, Dashboard, Transactions, Add, Reports
│       ├── services/           # Axios API client & endpoint service functions
│       ├── App.js
│       ├── index.js
│       └── styles.css
└── server/                     # Node.js + Express Backend
    ├── .env.example
    ├── config/
    │   └── db.js               # MongoDB connection setup
    ├── controllers/
    │   ├── authController.js
    │   └── transactionController.js
    ├── middleware/
    │   ├── authMiddleware.js   # JWT verification
    │   └── errorMiddleware.js  # Centralized error handling
    ├── models/
    │   ├── User.js
    │   └── Transaction.js
    ├── routes/
    │   ├── authRoutes.js
    │   └── transactionRoutes.js
    ├── package.json
    └── server.js
```

---

## Prerequisites

Make sure you have the following installed on your computer:

1. **Node.js** (v18 or higher recommended) and **npm**
2. **MongoDB** (either [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally on port `27017`, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) connection string)

---

## Step-by-Step Installation & Setup

### 1. Open the Project Folder

```bash
cd "personal expense tracker"
```

### 2. Configure Environment Variables

Copy the backend example environment file to `server/.env`:

```bash
cp server/.env.example server/.env
```

Open `server/.env` and verify or update the values:

```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/personal_expense_tracker
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

> If you are using MongoDB Atlas instead of local MongoDB, replace `MONGO_URI` with your Atlas connection string.

### 3. Install Backend Dependencies

```bash
cd server
npm install
```

### 4. Install Frontend Dependencies

Open a new terminal tab/window from the project root:

```bash
cd client
npm install
```

---

## Running the Application Locally

### 1. Start MongoDB (if running locally)

On macOS (Homebrew):

```bash
brew services start mongodb-community
```

*(On Linux/Windows, start the `mongod` service or run `mongod` in a separate terminal.)*

### 2. Start the Backend Server

In the `server/` directory:

```bash
npm run dev
```

*(Or `npm start` to run without nodemon.)*

You should see:
```text
MongoDB connected: 127.0.0.1
Server running on http://localhost:5001
```

### 3. Start the Frontend React App

In a second terminal, inside the `client/` directory:

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:5173
```

---

## REST API Endpoints

### Authentication
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user | Public |
| `POST` | `/api/auth/login` | Log in and receive JWT token | Public |
| `GET` | `/api/auth/me` | Get current logged-in user | Private |

### Transactions (Requires `Authorization: Bearer <token>`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/transactions` | Add a new transaction | Private |
| `GET` | `/api/transactions` | Get user's transactions (supports `type`, `category`, `search`, `sort`) | Private |
| `GET` | `/api/transactions/summary` | Get dashboard totals, category breakdown & monthly summary | Private |
| `GET` | `/api/transactions/:id` | Get a single transaction by ID | Private |
| `PUT` | `/api/transactions/:id` | Update a transaction | Private |
| `DELETE` | `/api/transactions/:id` | Delete a transaction | Private |
