# Meal Mate - Smart Mess Booking & Restaurant Management System

A full-stack REST API application (Exercise 8) for managing meal reservations.
React frontend + Express REST API + SQLite persistent database.

## Tech Stack

**Frontend:** React 18, React Router v6, Tailwind CSS, Axios, React Hot Toast
**Backend:** Node.js, Express 4, SQLite3, CORS, Nodemon, JWT, bcryptjs
**Database:** SQLite (`server/database/database.db`)

## Folder Structure

```
mealmate/
├── client/                     # React frontend (Vite)
│   ├── src/
│   │   ├── components/         # Navbar, Footer, ProtectedRoute, Spinner, QuantityStepper
│   │   ├── pages/              # Home, About, Register, Login, Dashboard, BookingForm, MyBookings, Profile, NotFound
│   │   ├── context/            # AuthContext (JWT-based auth)
│   │   ├── services/           # Axios API client (services/api.js)
│   │   ├── data/               # Restaurant & pricing data (display only)
│   │   ├── App.jsx             # Routes
│   │   └── main.jsx            # Entry point
│   ├── vite.config.js          # /api proxy → http://localhost:5000
│   └── package.json
├── server/                     # Express backend
│   ├── controllers/            # bookingController.js, authController.js
│   ├── routes/                 # bookingRoutes.js, auth.js
│   ├── models/                 # bookingModel.js (SQL + pricing logic)
│   ├── middleware/             # JWT authentication middleware
│   ├── database/               # database.js (SQLite setup) + database.db
│   ├── server.js               # Entry point
│   └── package.json
└── README.md
```

## Installation

```bash
# 1. Backend dependencies
cd server
npm install

# 2. Frontend dependencies
cd ../client
npm install
```

## Running the Application

**Terminal 1 – Backend** (`npm start` runs the server with Nodemon):

```bash
cd server
npm start          # nodemon server.js  →  http://localhost:5000
```

**Terminal 2 – Frontend:**

```bash
cd client
npm run dev        # Vite dev server  →  http://localhost:5173
```

The frontend proxies `/api` requests to `http://localhost:5000` (see `client/vite.config.js`).

## Database Schema (SQLite)

```sql
CREATE TABLE users (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  email      TEXT UNIQUE NOT NULL,
  phone      TEXT NOT NULL,
  password   TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE bookings (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER NOT NULL,                      -- FK → users(id)
  booking_type TEXT DEFAULT 'mess' CHECK (booking_type IN ('mess','restaurant')),
  hotel_name   TEXT DEFAULT '',
  meal_time    TEXT DEFAULT '',
  meal_type    TEXT NOT NULL CHECK (meal_type IN ('Breakfast','Lunch','Dinner')),
  booking_date TEXT NOT NULL,                          -- YYYY-MM-DD
  persons      INTEGER NOT NULL CHECK (persons > 0),
  price        INTEGER DEFAULT 0,                      -- price per person (server-computed)
  instructions TEXT DEFAULT '',
  status       TEXT DEFAULT 'confirmed' CHECK (status IN ('confirmed','completed','cancelled')),
  items        TEXT DEFAULT '[]',
  total_amount INTEGER DEFAULT 0,                      -- price × persons (server-computed)
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

Customer name, email and phone are stored on the `users` table and are
returned with each booking (`customer_name`, `email`, `phone`) via a SQL JOIN.

### Pricing (server-side, never trusted from the client)

| Meal      | Mess (₹/person) |
|-----------|------------------|
| Breakfast | 50               |
| Lunch     | 100              |
| Dinner    | 80               |

Restaurant bookings use the per-restaurant price table in
`server/models/bookingModel.js`. The server always calculates
`total_amount = price × persons` — client-submitted prices are ignored.

## API Endpoints

Base URL: `http://localhost:5000/api` (all booking endpoints require a JWT `Authorization` header)

### Authentication

| Method | Endpoint       | Description         | Auth |
|--------|----------------|---------------------|------|
| POST   | /api/register  | Create new account  | No   |
| POST   | /api/login     | Login & get JWT     | No   |
| GET    | /api/profile   | Get user profile    | Yes  |

### Bookings (CRUD + filtering)

| Method | Endpoint                     | Description            | Auth |
|--------|------------------------------|------------------------|------|
| GET    | /api/bookings                | All bookings (filters) | Yes  |
| GET    | /api/bookings/:id            | Single booking         | Yes  |
| POST   | /api/bookings                | Create booking         | Yes  |
| PUT    | /api/bookings/:id            | Update booking         | Yes  |
| DELETE | /api/bookings/:id            | Cancel booking         | Yes  |
| GET    | /api/bookings/dashboard      | Dashboard stats        | Yes  |

### Query parameters (server-side filtering)

| Param         | Example                    | Description                        |
|---------------|----------------------------|------------------------------------|
| meal_type     | `?meal_type=Lunch`         | Breakfast / Lunch / Dinner         |
| booking_date  | `?booking_date=2026-08-20` | Exact date (YYYY-MM-DD)            |
| status        | `?status=confirmed`        | confirmed / completed / cancelled  |
| booking_type  | `?booking_type=mess`       | mess / restaurant                  |
| search        | `?search=spice`            | Matches hotel, meal, date, ID, customer name/email |
| limit         | `?limit=10`                | Max rows returned                  |

## CRUD Operations & HTTP Status Codes

| Operation | Method + Endpoint    | Success | Errors                                                        |
|-----------|----------------------|---------|---------------------------------------------------------------|
| CREATE    | POST /api/bookings   | 201     | 400 validation, 401 no token, 409 duplicate                   |
| READ      | GET /api/bookings    | 200     | 400 bad filter value, 401 no token                            |
| READ one  | GET /api/bookings/:id| 200     | 400 invalid id, 404 not found, 401 no token                   |
| UPDATE    | PUT /api/bookings/:id| 200     | 400 validation, 404 not found, 409 duplicate                  |
| DELETE    | DELETE /api/bookings/:id | 200 | 400 invalid id, 404 not found                              |

Responses are JSON: `{ bookings: [...] }`, `{ booking: {...} }` or `{ error: "message" }`.

## Postman / Thunder Client Examples

> All booking requests need an `Authorization: Bearer <token>` header.
> Get a token by logging in (step 1) and copying the `token` from the response.

### 1. Login

```
POST http://localhost:5000/api/login
Body (JSON): { "email": "you@example.com", "password": "yourpassword" }
```
Response: `{ "message": "Login successful", "token": "eyJ...", "user": {...} }`

### 2. GET all bookings

```
GET http://localhost:5000/api/bookings
```
Response: `{ "bookings": [ { "id": 1, "meal_type": "Lunch", ... } ], "count": 1 }`

### 3. GET one booking

```
GET http://localhost:5000/api/bookings/1
```
Response: `{ "booking": { "id": 1, "customer_name": "...", ... } }`

### 4. Filter bookings (meal type)

```
GET http://localhost:5000/api/bookings?meal_type=Lunch
```
Other examples:
- `GET .../api/bookings?meal_type=Lunch&status=confirmed`
- `GET .../api/bookings?booking_date=2026-08-20`
- `GET .../api/bookings?status=cancelled`
- `GET .../api/bookings?search=spice`
- `GET .../api/bookings?limit=5`

### 5. POST – create a booking

```
POST http://localhost:5000/api/bookings
Body (JSON):
{
  "booking_type": "mess",
  "meal_type": "Lunch",
  "booking_date": "2026-08-20",
  "persons": 3,
  "instructions": "less spicy"
}
```
Response (201):
```json
{
  "message": "Booking created successfully",
  "booking": {
    "id": 12, "booking_type": "mess", "meal_type": "Lunch",
    "booking_date": "2026-08-20", "persons": 3,
    "price": 100, "total_amount": 300,
    "status": "confirmed", "customer_name": "You"
  }
}
```

### 6. PUT – update a booking

```
PUT http://localhost:5000/api/bookings/12
Body (JSON): { "persons": 5, "meal_type": "Dinner" }
```
Response (200): `{ "message": "Booking updated successfully", "booking": { "total_amount": 400, ... } }`

### 7. DELETE – cancel a booking

```
DELETE http://localhost:5000/api/bookings/12
```
Response (200): `{ "message": "Booking cancelled successfully", "booking": { "status": "cancelled", ... } }`

### Error examples

| Request | Response |
|---------|----------|
| POST invalid meal_type (`"Brunch"`) | `400 { "error": "Validation failed", "details": { "meal_type": "..." } }` |
| POST duplicate (same meal + date) | `409 { "error": "Duplicate booking: ..." }` |
| GET `/api/bookings/999` | `404 { "error": "Booking not found" }` |
| No token | `401 { "error": "Access denied. No token provided." }` |
| GET `/api/unknown` | `404 { "error": "API endpoint not found" }` |

## How the Frontend Communicates with the Backend

```
Meal Mate React UI (client/src)
        ↓  Axios (client/src/services/api.js)
        ↓  /api proxy (vite.config.js → http://localhost:5000)
Express REST API (server/server.js)
        ↓
Routes (server/routes/bookingRoutes.js)
        ↓
Controllers (server/controllers/bookingController.js)  ← validation & status codes
        ↓
Models (server/models/bookingModel.js)  ← SQL queries + pricing
        ↓
SQLite (server/database/database.db)
        ↓
JSON Response → React UI updates (toast messages + re-fetch)
```

- All API calls use `async/await` with Axios.
- The Axios interceptor adds the JWT token to every request.
- Filtering on the **My Bookings** page is done **on the server** via query
  parameters — the React app re-fetches when filters change (no client-side filtering).
- After create/update/delete, the list is refreshed automatically from SQLite.

## Features

- JWT authentication, protected routes
- Full CRUD: create, read, update, cancel bookings
- Server-side search & filtering (meal type, date, status, type, customer search)
- Server-computed pricing: `total_amount = price × persons`
- Duplicate booking prevention (409)
- Validation on both frontend and backend (names, dates, persons, meal types, IDs)
- Toast notifications, loading states, confirmation dialogs
- Responsive dark UI with Tailwind CSS

## Running Tests (optional)

```bash
cd server
npm start        # in one terminal
# then in another terminal hit the API directly:
curl -X POST http://localhost:5000/api/login -H "Content-Type: application/json" \
  -d "{\"email\":\"you@example.com\",\"password\":\"yourpassword\"}"
curl http://localhost:5000/api/bookings -H "Authorization: Bearer <token>"
```
