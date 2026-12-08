# Pharmacy Management System (MERN)

Node.js + Express + MongoDB backend, React (Vite) frontend.

```
pharmacy-management/
├── backend/    -> API (port 5000)
└── frontend/   -> React app (port 3000)
```

## 1. Requirements
- Node.js (LTS) from nodejs.org
- MongoDB Community Server running locally, OR a free MongoDB Atlas connection string

## 2. Run the backend
```
cd backend
npm install
```
Open `backend/.env` and set `MONGO_URI` (default is local MongoDB: `mongodb://127.0.0.1:27017/pharmacy_management`) and a `JWT_SECRET`.
```
npm start
```
You should see "Server running on port 5000" and "MongoDB Connected Successfully".

## 3. Run the frontend (second terminal)
```
cd frontend
npm install
npm start
```
Open http://localhost:3000

## 4. How it matches the flowchart
| Flowchart block   | Where                                                       |
|-------------------|-------------------------------------------------------------|
| Register / Login  | `frontend/src/pages/AuthPage.jsx`, `backend/routes/authRoutes.js` |
| Customer: Search medicine | Customer dashboard -> Search & Order, `GET /api/medicines` |
| Customer: Order medicine  | `POST /api/customer/orders`                          |
| Customer: Complain        | `POST /api/customer/complaints`                      |
| Retailer: Medicine add    | `POST /api/retailer/add-medicine`                    |
| Retailer: Order see       | `GET /api/retailer/orders`                           |
| Retailer: Expiry handle   | `GET /api/retailer/expiry` (+ delete expired items)  |
| Retailer: Complain answer | `PUT /api/retailer/complaints/:id/answer`            |

## 5. API summary
- `POST /api/auth/register` `{ name, email, password, role }`
- `POST /api/auth/login` `{ email, password }` -> `{ token, user }`
- All other routes need the header `Authorization: Bearer <token>` (the frontend adds it automatically).
