# MediSlot Clinic Appointment Booking System

ITUE301 AWDF practical examination project (Set B).

## Technology stack

- Frontend: React, Vite, React Router, Axios
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose
- Authentication dependencies: JWT, bcrypt
- Other backend dependencies: node-cache, dotenv, cors

## Prerequisites

- Node.js and npm
- MongoDB running locally or a MongoDB URI you can access

## Setup and run

Open two terminals from the `MediSlot` directory. Start MongoDB before starting
the backend.

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

### Backend

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm start
```

Set `MONGO_URI` in `backend/.env` to your MongoDB connection string. The backend
connects to MongoDB before listening on the configured `PORT` (5000 by default).
Replace the example `JWT_SECRET` with a long, private random value before using
the API. For local development, `npm run dev` generates a temporary random
secret if none is configured; tokens from that run will not remain valid after
the server restarts. `npm start` requires `JWT_SECRET` to be configured.
Check `http://localhost:5000/api/v1/health` for the health response.

### Seed sample doctors

With MongoDB running and `backend/.env` configured:

```powershell
cd backend
npm run seed
```

The seed command safely reuses doctors with matching names and inserts only
missing sample records. One sample doctor is marked unavailable.

The frontend and backend run independently. Do not commit the generated `.env`
file; the root `.gitignore` excludes it.

## Backend API

All API routes use the `/api/v1` prefix. JSON responses use a `success` flag;
protected routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Authentication |
| --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public; always creates a patient |
| `POST` | `/api/v1/auth/login` | Public |
| `GET` | `/api/v1/doctors` | Public |
| `PATCH` | `/api/v1/doctors/:id` | Doctor role |
| `POST` | `/api/v1/appointments` | Patient role |
| `GET` | `/api/v1/appointments/my` | Patient role |
| `GET` | `/api/v1/appointments/doctor` | Doctor role linked to a Doctor profile |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Authenticated appointment owner |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor role linked to the appointment's Doctor profile |

Successful registration and appointment creation return `201`. Login, reads,
updates, and cancellations return `200`. Invalid input returns `400`, missing or
invalid authentication returns `401`, disallowed access returns `403`, missing
resources return `404`, conflicting or duplicate records return `409`, and
unexpected server errors return `500`.

### Postman or Thunder Client

1. Start MongoDB, configure `backend/.env`, and run `npm start` from `backend`.
2. Set a collection variable `baseUrl` to `http://localhost:5000/api/v1`.
3. Register a patient with `POST {{baseUrl}}/auth/register`, then log in with
   `POST {{baseUrl}}/auth/login`. Save the returned token as `patientToken`.
4. Call `GET {{baseUrl}}/doctors` without authentication and copy an available
   doctor's `_id`.
5. Add `Authorization: Bearer {{patientToken}}` to patient appointment requests.
   Submit `doctorId`, a future `date` in `YYYY-MM-DD` format, a valid `timeSlot`,
   and optionally `visitType` (`in-person` or `video`). A supplied `fee` is
   ignored; the API calculates it.
6. To test doctor-only endpoints, use a doctor account provisioned through a
   trusted database/admin process with `role: "doctor"` and a `doctorId`
   reference to its Doctor profile, then log in to get `doctorToken`. Public
   registration intentionally cannot create doctor or admin accounts.
7. Test conflict responses by booking the same doctor, date, and time twice;
   the second active booking returns `409`. Cancel the first booking, then
   repeat to confirm a cancelled slot can be booked again.
8. Use the appointment ID from a successful booking to test ownership,
   cancellation, and the doctor status sequence `checked-in`,
   `in-consultation`, then `completed`. A second patient token should receive
   `403` when cancelling someone else's appointment.

Run the automated API integration tests with `npm test` from `backend`. They
use a uniquely named local MongoDB test database and remove it after the run.

## Richardson Maturity Model

Level 2: The API exposes resources at URLs and uses standard HTTP methods, status codes, and JSON representations.
It does not include hypermedia links or actions in responses, so it does not reach Level 3.
