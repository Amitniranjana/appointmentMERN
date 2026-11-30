# Doctor Appointment Booking App (MERN)

A full-stack doctor appointment booking application built with MongoDB, Express, TypeScript, and React (Vite). Users can register, sign in, book appointments for available doctors and time slots, view their upcoming bookings, and cancel appointments.

## Features

- User registration and login with password hashing (`bcryptjs`) and JWT authentication
- Supports both `httpOnly` cookie and `Authorization: Bearer <token>` authentication
- Double-booking prevention using a compound unique index on `(doctorName, date, timeSlot)`
- Past-date booking validation
- Protected appointment dashboard (view, book, and cancel your own appointments)

## Tech Stack

- **Backend:** Node.js, Express 5, TypeScript, Mongoose (MongoDB), JSON Web Tokens, bcryptjs
- **Frontend:** React 18, Vite, React Router DOM, Axios

## Project Structure

```text
appointmentMERN/
├── backend/
│   ├── src/
│   │   ├── config/db.ts              # MongoDB connection
│   │   ├── controllers/authentication.ts
│   │   ├── middlewares/auth.ts       # JWT auth middleware
│   │   ├── models/
│   │   │   ├── User.ts
│   │   │   └── Appointment.ts
│   │   ├── routes/
│   │   │   ├── authRoutes.ts
│   │   │   └── appointmentRoutes.ts
│   │   └── index.ts                  # Express app entry point
│   ├── package.json
│   └── tsconfig.json
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Auth.jsx              # Login & Register page
│   │   │   └── Dashboard.jsx         # Booking & appointments list
│   │   ├── api.js                    # Axios instance with auth interceptor
│   │   ├── App.jsx                   # Routes & protected route guard
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js                # Proxies /api to http://localhost:5000
├── API_DOCS.md
└── README.md
```

## Environment Variables

Create a `.env` file inside `backend/`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
```

> `CLIENT_URL` is optional in development; CORS defaults to allowing `http://localhost:5173` and `http://localhost:3000`.

## Setup & Running Locally

### 1. Backend

```bash
cd backend
npm install
npm run dev
```

The backend runs at `http://localhost:5000`.

Useful scripts:
- `npm run dev` — start development server with `tsx watch`
- `npm run build` — compile TypeScript to `dist/`
- `npm start` — run compiled build (`node dist/index.js`)

### 2. Frontend

```bash
cd client
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:5000`.

## Deployment

### Backend (Render / Railway / VPS)
- **Root Directory:** `backend`
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `PORT` (provided by platform or `5000`)
  - `MONGO_URI` — MongoDB Atlas connection string
  - `JWT_SECRET` — Strong secret string
  - `CLIENT_URL` — Deployed frontend URL (e.g. `https://your-app.vercel.app`, supports comma-separated URLs)
  - `NODE_ENV=production`

### Frontend (Vercel / Netlify)
- **Root Directory:** `client`
- **Build Command:** `npm install && npm run build`
- **Output Directory:** `dist`
- **Environment Variables:**
  - `VITE_API_URL` — Deployed backend URL (e.g. `https://your-backend.onrender.com`)

> `client/vercel.json` is included so page refreshes on `/dashboard` route back to `index.html`.

## API Overview

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | No | Server health check |
| `POST` | `/api/auth/register` | No | Register a new user |
| `POST` | `/api/auth/login` | No | Sign in and receive JWT |
| `POST` | `/api/auth/logout` | No | Clear auth cookie |
| `GET` | `/api/appointments` | Yes | List logged-in user's appointments |
| `POST` | `/api/appointments` | Yes | Book a new appointment |
| `DELETE` | `/api/appointments/:id` | Yes | Cancel an appointment |

For full request/response examples and error codes, see [API_DOCS.md](./API_DOCS.md).
