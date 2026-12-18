# AttendIQ – Student Attendance Management System

A simple, demo-ready attendance system for colleges, built as a minor project based on **SIH25016**.
Admins manage students, teachers and subjects; teachers mark attendance; students track their own
percentage and get warned when they fall below 75%.

## Features

**Admin**
- Dashboard: total students, teachers, subjects, overall attendance %
- Add / edit / delete students, teachers and subjects
- Assign a subject to a teacher (choose the teacher when adding or editing the subject)

**Teacher**
- Dashboard with own subjects
- Mark attendance by subject and date (Present / Absent toggles, "Mark all present")
- View and edit past records (pick any past date)
- Subject report: each student's %, students below 75% highlighted

**Student**
- Overall and subject-wise attendance % (green at 75% or more, red below)
- Attendance history (date, subject, status)
- Warning banner when any subject is below 75%

**Analytics (admin and teacher)**: subject-wise bar chart, present/absent pie chart, defaulter list, CSV export.

## Tech stack
React (Vite) + Tailwind CSS + Recharts · FastAPI (Python) · MongoDB (PyMongo) · JWT + bcrypt

## Project structure
```
backend/   main.py, database.py, auth.py, models.py, utils.py, seed.py, routes/
frontend/  src/ (App.jsx, auth.jsx, api.js, components/, pages/)
```
Collections: `users`, `subjects`, `attendance` (`student_id, subject_id, date, status, marked_by`).

## Setup

**1. Backend** (Python 3.10+; MongoDB running locally, or use `MONGO_URL=mongomock`)
```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp ../.env.example .env                              # edit values if needed
uvicorn main:app --reload                            # http://localhost:8000/docs
```
Demo data is created automatically the first time the API starts. To reset it: `python seed.py --reset`.

**2. Frontend** (Node 18+)
```bash
cd frontend
npm install
npm run dev                                          # http://localhost:5173
```

## Demo credentials
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@demo.com | Admin@123 |
| Teacher | teacher@demo.com | Teacher@123 |
| Student | student@demo.com | Student@123 |

The demo teacher handles Data Structures and Database Systems. The demo student is below 75% in
Computer Networks, so the warning banner shows.

## Design notes (for viva)
- **Auth:** passwords are hashed with bcrypt; login returns a JWT; every API call sends it as `Authorization: Bearer`.
  `require_role()` in `auth.py` blocks roles that should not reach an endpoint.
- **Attendance %:** one MongoDB aggregation (`utils.stats`) counts present/total per student and subject; all dashboards, reports and the CSV reuse it.
- **Upsert:** saving attendance updates the record for (student, subject, date) if it exists, so editing a past day never creates duplicates.
- **Simplification:** every student is enrolled in every subject.

## Screenshots
Add images to `screenshots/` and link them here:
`![Login](screenshots/login.png)`
