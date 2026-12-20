# MediSlot 🩺

A full-stack doctor appointment booking app built with the **MERN** stack (MongoDB, Express, React, Node.js).

Patients find doctors by specialty, name or city, see live slot availability, and book appointments. Doctors get a dashboard to manage bookings and set their own working hours.

## Features

**Patients**
- Sign up / log in (JWT auth, bcrypt-hashed passwords)
- Browse and search doctors, filter by specialty
- Pick a date (next 14 days) and see free, taken and past time slots
- Book with an optional reason for visit
- View upcoming appointments and history, cancel bookings

**Doctors**
- Sign up as a doctor with specialty, fee, experience and city
- Dashboard with today's patients, upcoming bookings, completed visits and earnings
- Mark appointments as completed or cancel them
- Set working days, hours, slot length, fee, and turn new bookings on or off

**Under the hood**
- Double-booking is prevented at the database level with a unique partial index on `(doctor, date, time)` for active bookings
- Role-based route protection on both the API and the React router
- Central error handling with readable messages

## Tech stack

| Layer    | Tech |
|----------|------|
| Frontend | React 19, Vite, React Router, Tailwind CSS v4 |
| Backend  | Node.js, Express 5, Mongoose |
| Database | MongoDB |
| Auth     | JSON Web Tokens, bcryptjs |

## Project structure

```
medislot/
├── server/            Express REST API
│   └── src/
│       ├── models/        User, Doctor, Appointment
│       ├── routes/        auth, doctors, appointments
│       ├── middleware/    auth (JWT + roles), errors
│       ├── seed.js        demo data
│       └── index.js
└── client/            React frontend
    └── src/
        ├── pages/         Home, Doctors, DoctorDetail, Login, Register, MyAppointments, DoctorDashboard
        ├── components/
        ├── context/       AuthContext
        └── api/           fetch wrapper
```

## Getting started

You need **Node.js 18+** and a MongoDB database. Use a local MongoDB install or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

```bash
# 1. API
cd server
npm install
cp .env.example .env      # then edit MONGO_URI and JWT_SECRET
npm run seed              # optional: demo doctors + demo patient
npm run dev               # http://localhost:5000

# 2. Frontend (in a second terminal)
cd client
npm install
npm run dev               # http://localhost:5173
```

The Vite dev server proxies `/api` to `localhost:5000`.

### Demo accounts (after `npm run seed`)

| Role    | Email                     | Password    |
|---------|---------------------------|-------------|
| Patient | patient@medislot.dev      | password123 |
| Doctor  | doctor1@medislot.dev … doctor6@medislot.dev | password123 |

## API overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST  | `/api/auth/register` | – | Sign up as a patient or doctor |
| POST  | `/api/auth/login` | – | Log in, returns a JWT |
| GET   | `/api/auth/me` | ✓ | Current user |
| GET   | `/api/doctors?specialty=&q=` | – | List and search doctors |
| GET   | `/api/doctors/specialties` | – | All specialties |
| GET   | `/api/doctors/:id` | – | Doctor profile |
| GET   | `/api/doctors/:id/slots?date=YYYY-MM-DD` | – | Slots with availability |
| GET/PATCH | `/api/doctors/me/profile` | doctor | View or update own profile and hours |
| POST  | `/api/appointments` | patient | Book a slot |
| GET   | `/api/appointments/mine` | ✓ | Own appointments (patient or doctor) |
| PATCH | `/api/appointments/:id/status` | ✓ | Cancel, or complete (doctor only) |

## Roadmap

- Email reminders before appointments
- Online payments for consultation fees
- Doctor photos and ratings/reviews
- Admin panel to verify doctors

## License

MIT
