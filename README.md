# MediSlot Clinic Appointment Booking System

ITUE301 AWDF practical examination project (Set B).

## Technology stack

- Frontend: React, Vite, React Router, Axios
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose
- Authentication: JWT and bcrypt
- Backend utilities: node-cache, dotenv, cors, Node.js EventEmitter

## Project structure

```text
MediSlot/
├── backend/
│   ├── config/       # MongoDB and in-memory cache configuration
│   ├── controllers/  # Authentication, doctor, and appointment handlers
│   ├── events/       # Shared appointment event emitter
│   ├── listeners/    # Asynchronous reminder listener
│   ├── middleware/   # Logging, authentication, authorization, validation, errors
│   ├── models/       # User, Doctor, and Appointment schemas
│   ├── routes/       # Versioned REST API routes
│   ├── scripts/      # Doctor seed and development startup
│   ├── test/         # Backend integration tests
│   ├── utils/        # Shared backend helpers
│   └── server.js
├── frontend/
│   ├── src/components/
│   ├── src/context/
│   ├── src/pages/
│   ├── src/services/
│   └── src/utils/
├── .gitignore
└── README.md
```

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

## Environment and MongoDB

Copy [`backend/.env.example`](./backend/.env.example) to `backend/.env` and set:

| Variable | Purpose | Local example |
| --- | --- | --- |
| `PORT` | Express listening port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/medislot` |
| `JWT_SECRET` | Secret used to sign access tokens | Use a long, private random value |

Start the MongoDB service before the backend. The backend connects to the
database and initializes its model indexes before accepting requests. The seed
command inserts three sample doctors, including one unavailable doctor, and
does not duplicate doctors with matching names.

## Authentication and authorization

Registration is public and always creates a `patient`; client-supplied roles
are ignored. Login returns a one-hour JWT. Send it as
`Authorization: Bearer <token>` to protected endpoints. Patient routes are
restricted to patients, doctor routes to doctors, and appointment cancellation
is restricted to the owning patient. Doctor accounts are provisioned by a
trusted administrator and linked to a Doctor profile using `User.doctorId`.

## Backend API

All API routes use the `/api/v1` prefix. JSON responses use a `success` flag;
protected routes require `Authorization: Bearer <token>`.

The exam specification lists eight core endpoints. This build also includes
`GET /api/v1/appointments/doctor` so the doctor panel can load appointments
scoped to the authenticated doctor's linked profile.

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

## Database models and relationships

The database uses these exact collection names:

- `User`: patient, doctor, or admin account. Doctor accounts may include an
  optional `doctorId` reference to their Doctor profile. Password hashes are
  excluded from normal queries and API responses.
- `Doctor`: name, specialization, consultation fee, and availability.
- `Appointment`: appointment number, date/time, visit type, fee, status,
  `patientId` reference to `User`, and `doctorId` reference to `Doctor`.

Appointments are stored in their own collection rather than embedded in a User
document. The appointment model has indexes for doctor/date/time-slot lookup
and patient/date listing.

## Appointment validation and fees

The booking API validates the doctor ID, doctor availability, future date,
allowed time slot, and visit type before saving. Dates are stored at midnight
UTC. The server calculates the fee: in-person visits cost the consultation
fee; video visits cost 80% of that fee, rounded to the nearest rupee. The
client's displayed estimate is not authoritative. Cancelled bookings do not
block a slot from being booked again.

## Doctor-list cache

`GET /api/v1/doctors` uses the in-process `node-cache` instance with the key
`doctors:all` and a 60-second TTL. Responses include `X-Cache: MISS` when
loaded from MongoDB and `X-Cache: HIT` when served from memory. Doctor
availability and detail changes invalidate the cached list after a successful
Mongoose save or update operation.
This cache is local to one backend process; it is not shared between replicas.

## Appointment events and reminder simulation

After an appointment is saved, the controller emits `appointment-booked`
through one shared custom EventEmitter instance. The event contains the
appointment number, doctor name, date, and time slot. A separate listener waits
two seconds, then logs the simulated SMS reminder start and completion with
ISO timestamps. Listener failures are caught and logged. The HTTP `201`
response is returned without awaiting the reminder. No SMS provider is
configured or contacted.

## Frontend lazy loading

React Router loads `DoctorPanel` through `React.lazy` and `Suspense`. The
production build emits it as a separate JavaScript chunk.

## Performance measurements

Local measurements taken on 2026-12-08; these are illustrative, not production
or cross-machine guarantees. The API comparison used Node.js v24.18.0,
MongoDB on localhost with three seeded doctors, and 40 paired loopback HTTP
requests. Each cold request followed a cache clear; its paired warm request
used the resulting cached list. Values are median end-to-end request times.

| Measurement | Cache miss / cold | Cache hit / warm |
| --- | ---: | ---: |
| `GET /api/v1/doctors` median latency (40 samples each) | 18.039 ms | 12.331 ms |

The Vite production build reported a `DoctorPanel` chunk of 3.46 kB (1.37 kB
gzipped). These local readings should be re-measured on the deployment
environment before making capacity or latency claims.

## Scaling considerations

- **Shared caching:** `node-cache` is per-process, so each horizontally scaled
  API instance can hold a different doctor list. Use Redis for a shared cache
  and publish invalidation across instances, or use short TTLs with an explicit
  invalidation strategy.
- **Durable reminders:** the current EventEmitter is process-local and
  in-memory. A process restart can lose a scheduled reminder. Use a message
  broker/worker (for example RabbitMQ, Kafka, or a managed queue) for durable
  delivery, retries, and dead-letter handling.
- **Concurrent bookings:** the current flow checks for a conflicting
  appointment before inserting it. Two simultaneous requests can both pass
  that check; the current compound lookup index is not unique. For production,
  reserve each doctor/date/time slot atomically with a unique constraint, and
  translate duplicate-key conflicts to HTTP `409`.
- **Horizontal API scaling:** JWT authentication is stateless, but cache and
  EventEmitter state are not shared across instances. Run multiple stateless
  API replicas behind a load balancer, use shared infrastructure for cache and
  background work, and keep MongoDB as the durable source of appointment data.

## Richardson Maturity Model

Level 2: The API exposes resources at URLs and uses standard HTTP methods, status codes, and JSON representations.
It does not include hypermedia links or actions in responses, so it does not reach Level 3.
