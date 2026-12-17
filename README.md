# BMSCE LMS

A full-stack learning management and coding contest portal built with React, Vite, Tailwind CSS, Express, and SQLite (`node:sqlite`).

> **Demo project** — seeded locally with realistic courses, contests, proctoring metrics, and runnable coding problems.

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, `lucide-react`
- **Backend:** Node.js, Express, built-in `node:sqlite`, `bcryptjs`, JWT
- **Code Execution:** Local Python 3 & Node.js runner for Arena sample tests and submissions

## Setup

```bash
npm install
npm run dev
```

- Frontend (Dev): `http://localhost:5175/bms-lms`
- Production Single-Server (`npm run build && npm start`): `http://localhost:3001/bms-lms`

## Cloud Deployment

Includes `Dockerfile`, `railway.json`, and `render.yaml` for full-stack Node 22+ (`node:sqlite`) + Python 3 deployment.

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
- `/contests/:contestId` & `/contests/:contestId/quiz` — Contest filtering, pagination, leaderboard, proctoring telemetry, and **mandatory 20-question Hard MCQ Pre-CIE 3 Qualifier** (Arrays & Hashing, Stacks & Parsing, Greedy & Stock DP, Math & Overflow Traps)
- `/contests/:contestId/arena` — Coding Arena displaying **`CIE 3 for C Section`** / **`CIE 3 A to K Section`** in the top-left corner, a **2-hour (`02:00:00`) descending countdown timer**, Easy LeetCode problems with 6–7 test cases each, Python/JS/C++ live execution, custom test case builder, and detailed Submit/Finish flows

## Deploy via GitHub (Render / Railway)

```bash
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

Then connect the GitHub repository in **Render** (uses `render.yaml`) or **Railway** (uses `railway.json` + `Dockerfile`).

