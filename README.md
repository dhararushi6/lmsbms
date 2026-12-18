# BMSCE LMS

A full-stack learning management and coding contest demo built with React, Vite, Express, and PostgreSQL on Vercel. Local development can use SQLite.

> **Demo project** — seeded with courses, contests, and practice questions. Arena results are simulated and do not execute submitted code. The Google-styled account picker is also a demo, not Google OAuth.

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, `lucide-react`
- **Backend:** Node.js, Express, PostgreSQL (or `node:sqlite` locally), `bcryptjs`, JWT
- **Practice results:** Simulated test results and question-specific reference outputs

## Setup

```bash
npm install
npm run dev
```

- Frontend (Dev): `http://localhost:5175`
- Production Single-Server (`npm run build && npm start`): `http://localhost:3001`

## Cloud Deployment

### Vercel with PostgreSQL

1. Connect a PostgreSQL database to the Vercel project, for example through the Neon Marketplace integration.
2. In the project's production environment, configure `DATABASE_URL` (or `POSTGRES_URL`) with the database connection string. You may also set a long, random `JWT_SECRET`; otherwise, the application generates and stores one in the database. Never commit either value.
3. Deploy the GitHub repository on Vercel with Node.js 22 or later. The `/api/*` routes run as a Vercel Function; the first request initializes the schema and demo data.

The PostgreSQL database is separate from any previous deployment. Existing accounts and server-side submissions are not automatically copied.

## Demo Login Credentials

| Role | Email | Password |
|---|---|---|
| Student (Google Sign-In / Primary) | `manshikumari.cs24@bmsce.ac.in` | `Demo@1234` |
| Student (Google Sign-In / Alt) | `manshiyadav367@gmail.com` | `Demo@1234` |

## Key Screens

- `/` — Public landing page with Walkthrough Request modal
- `/login` & `/signup` — Authentication with demo account support
- `/dashboard` — Level progression, XP/Streak/Courses/Assignments KPIs, Today's Challenge
- `/courses` & `/courses/:courseId` — Course directory, filtering, enrollment, and workspace tabs
- `/contests` & `/contests/:contestId` — Contest filtering, pagination, leaderboard, and proctoring integrity telemetry
- `/contests/:contestId` & `/contests/:contestId/quiz` — Contest details and a 10-question practice quiz
- `/contests/:contestId/arena` — Coding arena with DP and backtracking problems, simulated practice results, and custom-input reference outputs

## Deploy via GitHub

```bash
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

Connect the repository to the Vercel project and configure its PostgreSQL connection as described above.

