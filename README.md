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
- MongoDB (needed when database features are added)

## Setup and run

Open two terminals from the `MediSlot` directory.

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

The API listens on the configured `PORT` (5000 by default). Check
`http://localhost:5000/api/v1/health` for the health response.

The frontend and backend run independently. Do not commit the generated `.env`
file; the root `.gitignore` excludes it.
