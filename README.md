# MediSlot Clinic Appointment Booking System

Initial project scaffold for the ITUE301 AWDF practical examination (Set B).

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
