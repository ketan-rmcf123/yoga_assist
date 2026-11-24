# Yoga Assist - Backend (prototype)

This folder contains a small Express + SQLite backend used for the yoga_assist prototype. It provides simple profile/signup/login endpoints, records login events, and serves a list of avatar images.

Quick start (PowerShell):

1. Install dependencies

```powershell
cd backend
npm install
```

2. Start the server

```powershell
npm start
```

The server listens on port 4000 by default. You can set `PORT` env var to change it.

API highlights
- POST /api/signup { username, password } -> { id, username }
- POST /api/login { username, password } -> { id, username, last_login }
- POST /api/login/record { userId } -> { ok, ts }
- GET  /api/profile/:id -> user profile and total_logins
- GET  /api/profile/:id/logins?month=YYYY-MM -> login events for that month
- GET  /api/avatars -> list of avatar URLs (under /public/avatars)

Static avatar files are served under `/public/avatars` (sample SVGs included).

Notes & next steps
- This backend is intentionally minimal for local development. Passwords are hashed with bcrypt but there is no token-based session support. For production add JWT/session management and HTTPS.
