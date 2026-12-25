# SheShield — Women's Safety Portal (MERN Stack)

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) campus women's safety reporting and emergency response portal built for **Frigga Cloud Labs — Software Developer Intern Technical Assessment**.

- **Candidate:** Yalamanchi Rohitha (BCA AI/ML)
- **Email:** yalamanchirohitha@gmail.com | **Phone:** 7338197351
- **GitHub Repository:** https://github.com/Yalamanchirohitha/She-Sheild
- **Formal Assessment Report (PDF):** [docs/SheShield_Internship_Assessment_Report.pdf](docs/SheShield_Internship_Assessment_Report.pdf)

---

## Problem Statement

Campus safety reporting often suffers from fragmented emails, paper registers, unencrypted attachments, and slow emergency escalation. Students hesitate to report incidents when identity privacy is weak or status visibility is missing, while campus safety teams lack unified triage, assignment, live SOS alerts, and trend analytics.

## Solution & Key Features

- **Unified Role-Based Access Control (4 Roles):** `student`, `admin`, `security`, and `counselor` powered by JWT stored in `httpOnly`, `SameSite=Lax` cookies.
- **Confidential Incident Reporting:** Multi-category complaints with priority (`Low`/`Medium`/`High`), live GPS coordinates, Google Maps link generation, multi-image uploads (JPG/JPEG/PNG ≤ 5 MB), atomic `SHSYYYYNNNNN` tracking IDs, and print-ready dossiers.
- **Strict Anonymous Privacy Protection:** When a complaint is marked anonymous, staff API responses strip reporter identity fields **and** search queries exclude anonymous records from name/email matching.
- **Real-Time SOS Panic Button (Socket.io):** Floating SOS button on student screens with a **3-second cancel countdown + instant Send Now**, live GPS capture, quick message presets, instant red banner + Web Audio chime on staff consoles, email dispatch to campus safety and opted-in trusted contacts, and live status lifecycle (`Active` → `Acknowledged` → `Dispatched` → `Resolved` / `False Alarm`).
- **Trusted Personal Contacts:** Students can manage up to 5 personal contacts (`name`, `relationship`, `phone`, `email`, `notifyOnSos`) inside their profile for automatic email notifications and one-tap calling during emergencies.
- **Authenticated Evidence Storage:** Evidence images live privately under `server/uploads/` and are served exclusively via `GET /api/uploads/:filename` after verifying JWT cookie and ownership/staff role.
- **Admin Command Center & Analytics:** 6 KPI bento cards, 3 Chart.js visualizations (Status doughnut, Category bar, Priority doughnut), case assignment, priority escalation, paginated Users & Staff management, and CRUD for Emergency Contacts and Safety Resources (`http://`/`https://` validated).
- **Real Password Recovery & Security:** SHA-256 hashed single-use reset tokens (30-min TTL), current-password verification on password change, Helmet, CORS, Zod validation, and rate limiting.

---

## Technologies Used

| Layer | Technologies |
| :--- | :--- |
| **Frontend (`client/`)** | React 18.3, Vite 6.4, Tailwind CSS 3.4, React Router 7.1, Axios 1.7, Chart.js 4.4 / `react-chartjs-2`, Socket.io Client 4.8, Lucide Icons |
| **Backend (`server/`)** | Node.js 26 (ES Modules), Express 4.21, Mongoose 8.9, Socket.io 4.8, JWT (`jsonwebtoken`), `bcryptjs`, Multer, Nodemailer 6.9, Zod 3.24 |
| **Database** | MongoDB 9 (local or MongoDB Atlas) |
| **Security** | `helmet`, `cors`, `express-rate-limit`, `httpOnly` cookie JWT, RBAC middleware, Zod validation, private authenticated upload streaming |
| **Testing** | Node.js built-in test runner (`node --test`) — 14 integration tests |

---

## Application Architecture

```mermaid
flowchart LR
  subgraph Client["client/ (React + Vite + Tailwind CSS)"]
    Public["Public & Auth Pages"]
    Student["Student Portal + Floating SOS"]
    Staff["Admin / Security / Counselor Console"]
  end

  subgraph Server["server/ (Node.js + Express + Socket.io)"]
    MW["Helmet + CORS + Rate Limit + JWT Cookie + RBAC + Zod"]
    API["REST API (/api/*)"]
    WS["Socket.io (role:staff, user:<id>)"]
    Storage["storageService (Private Disk)"]
    Mailer["emailService (Nodemailer SMTP)"]
  end

  DB[("MongoDB (Mongoose)")]

  Client -- "Credentials Cookies" --> MW
  MW --> API
  Client <-- "WebSocket (Cookie Auth)" --> WS
  API --> DB
  API --> Storage
  API --> Mailer
  API --> WS
```

---

## API Overview

| Method | Endpoint | Purpose | Authorization |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Service liveness check | Public |
| `GET` | `/api/dashboard/public` | Public landing metrics | Public |
| `POST` | `/api/auth/register` | Register student account | Public (rate-limited) |
| `POST` | `/api/auth/login` | Login & set `httpOnly` JWT cookie | Public (rate-limited) |
| `POST` | `/api/auth/logout` | Clear session cookie | Public |
| `GET` | `/api/auth/me` | Hydrate current user session | Authenticated |
| `POST` | `/api/auth/forgot-password` | Generate 30-min hashed reset link | Public (rate-limited) |
| `POST` | `/api/auth/reset-password` | Reset password with token | Public (rate-limited) |
| `PUT` | `/api/users/me` | Update profile details | Authenticated |
| `PUT` | `/api/users/me/password` | Change password (verifies current) | Authenticated |
| `GET/POST/PUT/DELETE` | `/api/users/me/trusted-contacts` | Manage up to 5 trusted SOS contacts | Authenticated |
| `GET/POST` | `/api/complaints` | List scoped complaints / Submit report | Auth / Student |
| `GET/PATCH` | `/api/complaints/:id` | View dossier / Update status, priority, assign | Auth / Staff |
| `GET/POST/PATCH` | `/api/sos` | History / Trigger SOS / Update lifecycle | Auth / Student / Staff |
| `GET` | `/api/uploads/:filename` | Stream private evidence image | Owner or Staff |
| `GET/POST/PUT/DELETE` | `/api/contacts`, `/api/resources` | Emergency contacts & safety resources | Auth / Admin |
| `GET/POST/PATCH` | `/api/users` | Paginated directory, create staff, toggle active | Admin |
| `GET` | `/api/dashboard/student`, `/api/dashboard/staff` | KPI & Chart.js aggregations | Student / Staff |

---

## Setup & Installation

### 1. Prerequisites
- **Node.js** 18+ (verified on v26.15.1)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/sheshield`) or a MongoDB Atlas URI

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Configure Environment
Copy `server/.env.example` to `server/.env` and customize `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, and optional `SMTP_*` credentials (leaving SMTP blank uses the built-in dev console preview fallback).

### 4. Seed Default Data
```bash
npm run seed
```

Demo accounts *(password for all: `password` — change before production deployment)*:

| Role | Email |
| :--- | :--- |
| Administrator | `admin@sheshield.test` |
| Security Staff | `security@sheshield.test` |
| Counselor | `counselor@sheshield.test` |
| Student | `student@sheshield.test` |

### 5. Run the Application
```bash
# Terminal 1 — Backend API & Socket.io (http://localhost:5000)
npm run dev:server

# Terminal 2 — React Vite Frontend (http://127.0.0.1:5173)
npm run dev:client
```

Production build: `npm run build` (outputs `client/dist/`).

---

## Testing & Verification

Run the automated 14-test API integration suite (requires API server + MongoDB running):
```bash
npm test
```

Latest verified result: **14/14 tests passed** (0 failed, 0 skipped, ~1.37s) covering health check, public stats, `401` auth guard, portal-scoped login & `httpOnly` cookies, `403` RBAC, atomic `SHS`/`SOS` IDs, anonymous masking & search non-leakage, Zod validation, status/priority updates, trusted contacts CRUD, SOS lifecycle, `javascript:` URL XSS rejection, current-password check, and dashboard Chart.js datasets.

Client production build: **`vite build` succeeded (0 errors, 1,715 modules)**.

---

## Screenshots

| Landing Page | Login Portal |
| :---: | :---: |
| ![Landing Page](docs/screenshots/01_landing_page.png) | ![Login Portal](docs/screenshots/02_login_portal.png) |

| Student Dashboard | Submit Complaint |
| :---: | :---: |
| ![Student Dashboard](docs/screenshots/04_student_dashboard.png) | ![Submit Complaint](docs/screenshots/05_student_submit_complaint.png) |

| Floating SOS Modal | Profile & Trusted Contacts |
| :---: | :---: |
| ![SOS Modal](docs/screenshots/06_student_sos_modal.png) | ![Trusted Contacts](docs/screenshots/08_student_profile_trusted.png) |

| Admin Command Center | Complaints (Anonymous Masked) |
| :---: | :---: |
| ![Admin Dashboard](docs/screenshots/09_staff_admin_dashboard.png) | ![Complaints List](docs/screenshots/10_staff_complaints_list.png) |

| Live SOS Alerts Console | Users & Staff Management |
| :---: | :---: |
| ![SOS Console](docs/screenshots/11_staff_sos_console.png) | ![Users Management](docs/screenshots/12_staff_users_management.png) |

---

## AI-Assisted Development — Code0 (`frigga.code0`)

> **Action required before final submission:** Document 3–5 **real** activities you ran using the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) (installed on this machine as `frigga.code0`). Replace each placeholder below with what actually happened, what you independently verified, and the final outcome.

1. **Activity 1 — `[Enter real task name]`:** How Code0 helped → Files touched → What you independently verified → Final outcome.
2. **Activity 2 — `[Enter real task name]`:** How Code0 helped → Files touched → What you independently verified → Final outcome.
3. **Activity 3 — `[Enter real task name]`:** How Code0 helped → Files touched → What you independently verified → Final outcome.
4. **Activity 4 (optional) — `[Enter real task name]`:** How Code0 helped → Files touched → What you independently verified → Final outcome.

---

## Known Limitations

- **Local Development Hosting:** Currently verified locally (`127.0.0.1:5173` & `localhost:5000`); cloud deployment (Vercel/Render + MongoDB Atlas) is planned as a next step.
- **Local Disk Evidence Storage:** Evidence images are stored under `server/uploads/` via an abstracted `storageService.js` (ready to swap to Cloudinary/S3 for ephemeral cloud hosts).
- **Email Dev Fallback:** Without SMTP credentials configured in `server/.env`, Nodemailer logs email previews to the backend terminal rather than delivering real emails.
- **Browser Geolocation & Audio:** Geolocation requires HTTPS in production; Web Audio SOS chime may be muted by browser autoplay rules until user interaction.
- **Dependency Warning:** `server/` currently uses `multer@1.4.5-lts.2` (npm warns to upgrade to `multer@2.x`).
- **Bundle Size Notice:** Vite production bundle (`dist/assets/index-*.js`) is ~622 kB; route-level code splitting (`React.lazy`) is planned for optimization.
