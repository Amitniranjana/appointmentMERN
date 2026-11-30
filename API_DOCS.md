# API Documentation

**Base URL:** `http://localhost:5000/api`

## Authentication

Protected endpoints require a valid JWT passed in either of two ways:

1. **Authorization Header**
   ```http
   Authorization: Bearer <token>
   ```
2. **httpOnly Cookie** (`token`), set automatically on `/api/auth/register` and `/api/auth/login`.

---

## Health Check

### `GET /api/health`

Checks whether the server is running.

**Response (`200 OK`)**
```json
{
  "status": "ok",
  "message": "Server is running."
}
```

---

## Auth Endpoints

### `POST /api/auth/register`

Creates a new user account, sets the `token` cookie, and returns a JWT.

**Request Body**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

| Field | Type | Rules |
| --- | --- | --- |
| `name` | string | Required |
| `email` | string | Required, stored lowercase, unique |
| `password` | string | Required, minimum 6 characters |

**Response (`201 Created`)**
```json
{
  "message": "Account registered successfully.",
  "token": "<jwt_token>",
  "user": {
    "id": "665f1a2b3c4d5e6f7a8b9c0d",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**Error Responses**
- `400 Bad Request` — Missing fields or password shorter than 6 characters
- `409 Conflict` — `"An account with this email already exists."`

---

### `POST /api/auth/login`

Authenticates an existing user, sets the `token` cookie, and returns a JWT.

**Request Body**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (`200 OK`)**
```json
{
  "message": "Logged in successfully.",
  "token": "<jwt_token>",
  "user": {
    "id": "665f1a2b3c4d5e6f7a8b9c0d",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**Error Responses**
- `400 Bad Request` — `"Email and password are required."`
- `401 Unauthorized` — `"Invalid email or password."`

---

### `POST /api/auth/logout`

Clears the `token` httpOnly cookie.

**Response (`200 OK`)**
```json
{
  "message": "Logged out successfully."
}
```

---

## Appointment Endpoints (Protected)

All `/api/appointments` routes require authentication. Unauthenticated or invalid tokens return:
```json
{
  "message": "Authentication required. Please sign in."
}
```
(`401 Unauthorized`)

---

### `GET /api/appointments`

Returns all appointments belonging to the authenticated user, sorted by `date` and `timeSlot` ascending.

**Response (`200 OK`)**
```json
[
  {
    "_id": "665f2b1c3d4e5f6a7b8c9d0e",
    "user": "665f1a2b3c4d5e6f7a8b9c0d",
    "doctorName": "Dr. Sharma",
    "date": "2026-12-05",
    "timeSlot": "10:00 AM",
    "reason": "Regular checkup",
    "createdAt": "2026-11-30T05:30:00.000Z",
    "updatedAt": "2026-11-30T05:30:00.000Z"
  }
]
```

---

### `POST /api/appointments`

Books a new appointment for the authenticated user.

**Request Body**
```json
{
  "doctorName": "Dr. Sharma",
  "date": "2026-12-05",
  "timeSlot": "10:00 AM",
  "reason": "Regular checkup"
}
```

| Field | Type | Rules |
| --- | --- | --- |
| `doctorName` | string | Required |
| `date` | string | Required, `YYYY-MM-DD`, cannot be in the past |
| `timeSlot` | string | Required (e.g. `"10:00 AM"`) |
| `reason` | string | Optional (defaults to `""`) |

**Response (`201 Created`)**
```json
{
  "_id": "665f2b1c3d4e5f6a7b8c9d0e",
  "user": "665f1a2b3c4d5e6f7a8b9c0d",
  "doctorName": "Dr. Sharma",
  "date": "2026-12-05",
  "timeSlot": "10:00 AM",
  "reason": "Regular checkup",
  "createdAt": "2026-11-30T05:30:00.000Z",
  "updatedAt": "2026-11-30T05:30:00.000Z"
}
```

**Error Responses**
- `400 Bad Request` — Missing required fields or past date (`"Appointments cannot be booked for past dates."`)
- `409 Conflict` — Slot already booked (`"This time slot is already booked. Please choose another."`)

---

### `DELETE /api/appointments/:id`

Cancels an appointment belonging to the authenticated user.

**URL Parameters**
- `id` — MongoDB ObjectId of the appointment

**Response (`200 OK`)**
```json
{
  "message": "Appointment cancelled successfully."
}
```

**Error Responses**
- `400 Bad Request` — `"Invalid appointment ID."`
- `404 Not Found` — `"Appointment not found."` (when the ID does not exist or belongs to another user)
