# Student Management System

Full stack CRUD application: **React (Vite) + Node.js + Express + MySQL**.

## Features
- Student ID-card directory with a course sidebar and year filter
- Slide-in panel for profile, add and edit (full CRUD)
- Export the current view as CSV
- Search by name, email or roll number (debounced, server-side)
- Filter by course, paginated results
- Server-side validation with field-level errors, duplicate email/roll number detection
- Delete confirmation, loading and empty states, responsive layout

## Project structure
```
backend/    Express API + MySQL (schema.sql, routes/students.js)
frontend/   React app (components, api.js, styles.css)
```

## Run locally
1. **Database**: open MySQL and run `backend/schema.sql`.
2. **Backend**
   ```bash
   cd backend
   cp .env.example .env     # set DB_PASSWORD
   npm install
   npm run dev              # http://localhost:5000
   ```
3. **Frontend**
   ```bash
   cd frontend
   npm install
   npm run dev              # http://localhost:5173 (proxies /api to :5000)
   ```

## API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/students?search=&course=&year=&page=&limit=` | List with search, filter, pagination |
| GET | `/api/students/stats` | Counts per course and per year |
| GET | `/api/students/export` | CSV download of the current filter |
| GET | `/api/students/:id` | One student |
| POST | `/api/students` | Create |
| PUT | `/api/students/:id` | Update |
| DELETE | `/api/students/:id` | Delete |

## Deploy
- **Database**: Aiven, Railway or TiDB Cloud (free MySQL). Run `schema.sql` there.
- **Backend** (Render/Railway): root `backend`, start `npm start`; set env vars `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT`, `CLIENT_ORIGIN` (your Vercel URL).
- **Frontend** (Vercel): root `frontend`, build `npm run build`, output `dist`; set `VITE_API_URL` to the backend URL.
