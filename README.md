# Performance Review Web Application

A full-stack application for managing employee performance reviews, allowing Admins to manage cycles and Employees to submit feedback.

## Tech Stack
* **Backend:** Node.js, Express.js (In-Memory Database)
* **Frontend:** React.js

---

## Quick Start

### 1. Backend (Server)
Runs on `http://localhost:3000`.

```bash
cd backend
npm install
node index.js
```

### 2. Frontend (Client)
Runs on `http://localhost:5173`. Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

---

## Project Structure

```text
/backend
  └── index.js           # API routes & Data Store
/frontend
  ├── src/App.js          # Main Layout & Login Logic
  ├── src/AdminComponents.jsx # Admin Dashboard Views
  ├── src/AdminDashboard.jsx  # Admin Dashboard
  ├── src/EmployeeDashboard.jsx  # Employee Dashboard
  └── src/index.css       # Styling
```

---

## Assumptions

1.  **Data Persistence:** Uses an **In-Memory Store**. All data is reset when the server restarts.
2.  **Authentication:** Auth is simulated. The login screen lists all users, allowing you to switch personas (Admin/Employee) instantly for testing.
3.  **Self-Review:** Employees cannot be assigned to review themselves.

## Design Decisions

1.  **Component Reuse:** The `EmployeeDashboard` is reused within the Admin view ("My To-Do"), reflecting that Admins also participate in reviews.
2.  **Client-Server Separation:** Decoupled React and Express apps communicate via REST API, allowing independent development and scaling.
3.  **Minimalist CSS:** Custom CSS is used over frameworks to ensure a lightweight footprint and demonstrate core layout skills.

## API Endpoints

* `GET /api/employees` - List employees
* `POST /api/employees` - Create employee
* `GET /api/reviews` - List review cycles
* `POST /api/reviews` - Create review cycle
* `POST /api/reviews/:id/assign` - Assign a reviewer
* `GET /api/my-requests/:userId` - Get pending feedback tasks
* `POST /api/feedbacks/:id/submit` - Submit feedback