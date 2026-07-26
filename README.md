# Meal Mate - Smart Mess Booking & Restaurant Management System

A full-stack React + Express + SQLite application for managing meal reservations with JWT authentication and CRUD operations.

## Tech Stack

**Frontend:** React 18, React Router v6, Tailwind CSS, Axios, React Hot Toast  
**Backend:** Node.js, Express 4, SQLite3, JWT, bcryptjs  
**Database:** SQLite

## Folder Structure

```
mealmate/
├── client/                 # React frontend (Vite)
│   ├── src/
│   │   ├── components/     # Navbar, Footer, ProtectedRoute, Spinner
│   │   ├── pages/          # Home, About, Register, Login, Dashboard, BookingForm, MyBookings, Profile, NotFound
│   │   ├── context/        # AuthContext (JWT-based auth)
│   │   ├── services/       # Axios API client
│   │   ├── App.jsx         # Routes
│   │   └── main.jsx        # Entry point
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── server/                 # Express backend
│   ├── config/             # SQLite database setup
│   ├── controllers/        # Auth & Booking controllers
│   ├── middleware/          # JWT authentication middleware
│   ├── routes/             # Auth & Booking API routes
│   ├── database/           # SQLite database file (auto-created)
│   ├── server.js           # Entry point
│   ├── package.json
│   └── .env
└── README.md
```

## Installation

### Prerequisites
- Node.js (v18+)
- npm

### Setup

```bash
# 1. Navigate to the project root
cd mealmate

# 2. Install backend dependencies
cd server
npm install

# 3. Install frontend dependencies
cd ../client
npm install

# 4. Return to project root
cd ..
```

## Running the Application

### Development Mode (with API proxy)

**Terminal 1 - Backend:**
```bash
cd server
npm start
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

### Production Mode

```bash
# Build frontend
cd client
npm run build

# Start backend (serves built frontend)
cd ../server
npm start
```

Visit `http://localhost:5000`

## API Endpoints

### Authentication
| Method | Endpoint       | Description          | Auth Required |
|--------|---------------|----------------------|---------------|
| POST   | /api/register | Create new account   | No            |
| POST   | /api/login    | Login & get JWT      | No            |
| GET    | /api/profile  | Get user profile     | Yes           |

### Bookings
| Method | Endpoint            | Description         | Auth Required |
|--------|---------------------|---------------------|---------------|
| POST   | /api/bookings       | Create booking      | Yes           |
| GET    | /api/bookings       | Get all bookings    | Yes           |
| GET    | /api/bookings/:id   | Get single booking  | Yes           |
| PUT    | /api/bookings/:id   | Update booking      | Yes           |
| DELETE | /api/bookings/:id   | Delete booking      | Yes           |
| GET    | /api/bookings/dashboard | Dashboard stats | Yes           |

## CRUD Operations

| Operation | Feature               | Endpoint                    |
|-----------|-----------------------|-----------------------------|
| CREATE    | User Registration     | POST /api/register          |
| READ      | Login & View Bookings | POST /api/login, GET /api/bookings |
| UPDATE    | Edit Booking          | PUT /api/bookings/:id       |
| DELETE    | Cancel Booking        | DELETE /api/bookings/:id    |

## Pages

| Route          | Page          | Access     |
|----------------|---------------|------------|
| /              | Home          | Public     |
| /about         | About         | Public     |
| /register      | Register      | Public     |
| /login         | Login         | Public     |
| /dashboard     | Dashboard     | Protected  |
| /booking       | Booking Form  | Protected  |
| /my-bookings   | My Bookings   | Protected  |
| /profile       | Profile       | Protected  |
| *              | 404 Not Found | Public     |

## Features

- JWT-based authentication with localStorage token storage
- Protected routes (redirect to login if unauthenticated)
- Dashboard with booking statistics (total, upcoming, completed, cancelled)
- Create, Read, Update, Delete bookings
- Search bookings by meal type, date, or ID
- Filter bookings by status (all, confirmed, completed, cancelled)
- Edit confirmation before cancelling
- Toast notifications for success/error feedback
- Form validation with error messages
- Responsive design (mobile-first with Tailwind CSS)
- Dark theme UI with glass morphism effects
