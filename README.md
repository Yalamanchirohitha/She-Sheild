# SheShield — Women's Safety Portal (MERN Stack)

Modern, redesigned full-stack **MERN** (MongoDB, Express, React, Node.js) campus women's safety portal featuring confidential incident reporting, unified role-based access control, **real-time SOS panic alerts**, and **trusted personal contacts**.

All legacy PHP, MySQL, and Apache files have been completely removed.

---

## Tech Stack

- **Frontend (`client/`)**: React 18, Vite, Tailwind CSS, React Router v7, Axios, Chart.js (`react-chartjs-2`), Socket.io Client, Lucide Icons
- **Backend (`server/`)**: Node.js (ES Modules), Express 4, Mongoose 8, Socket.io 4, JWT (`httpOnly` cookies), `bcryptjs`, Multer, Nodemailer (SMTP), Zod, Helmet, CORS, `express-rate-limit`
- **Database**: MongoDB (local or MongoDB Atlas)

---

## Quick Start

### 1. Prerequisites
- **Node.js** 18+ (20+ LTS recommended)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/sheshield`) or a **MongoDB Atlas** URI

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Configure Environment
Copy `server/.env.example` to `server/.env` and update values as needed:
- `MONGODB_URI` — Local MongoDB or Atlas connection string
- `JWT_SECRET` — Long random secret string (required >= 24 chars in production)
- `CLIENT_URL` — Frontend origin (default `http://localhost:5173`)
- `SMTP_*` — Optional SMTP credentials for Nodemailer (leave blank in dev to log emails to console)
- `ADMIN_ALERT_EMAIL` — Campus safety inbox for complaint & SOS email alerts

### 4. Seed Default Data
```bash
npm run seed
```

Default development accounts (**password for all: `password`** — change immediately in production):

| Role | Email | Capabilities |
| :--- | :--- | :--- |
| **Administrator** | `admin@sheshield.test` | Full system access, assign staff, manage users/contacts/resources |
| **Security Staff** | `security@sheshield.test` | Dashboard, review/update complaints, respond to live SOS alerts |
| **Counselor** | `counselor@sheshield.test` | Dashboard, review/update complaints, respond to live SOS alerts |
| **Student** | `student@sheshield.test` | Submit complaints, track history, trigger SOS, manage trusted contacts |

### 5. Run in Development
Open two terminals from the repository root:
```bash
# Terminal 1 — API & Socket.io server (http://localhost:5000)
npm run dev:server

# Terminal 2 — React Vite client (http://localhost:5173)
npm run dev:client
```

### 6. Production Build
```bash
npm run build
```
Set `NODE_ENV=production` in `server/.env` and run `npm start` — Express automatically serves the built `client/dist/` bundle alongside `/api/*` and Socket.io.

---

## Key Features & Security Fixes

- **Complete Redesign (Exact SheShield Palette)**: Preserves `#e91e63` (primary), `#6a1b9a` (secondary), `#ff4081` (accent), `#f8f9fa` (canvas), and `#222235` (ink) with `Poppins` + `Inter` typography, split-screen glassmorphism auth, gradient bento KPI cards, mobile bottom nav, and print-ready dossiers.
- **Real-Time SOS / Panic Button**: Floating button on student screens with a **3-second cancel countdown + instant "Send Now"**, live GPS capture, quick message presets, Socket.io broadcast + audio chime on staff consoles, email dispatch to campus alert inbox + opted-in trusted contacts, and live responder status lifecycle (`Active` → `Acknowledged` → `Dispatched` → `Resolved` / `False Alarm`).
- **Trusted Personal Contacts**: Students can save up to 5 personal contacts (`name`, `relationship`, `phone`, `email`, `notifyOnSos`) in their profile for automatic email alerts and one-tap calling during emergencies.
- **Anonymous Privacy Guarantee**: On anonymous complaints, staff API responses strip reporter identity fields **and** search queries exclude anonymous records from name/email matching.
- **Authenticated Evidence Uploads**: Files are stored privately under `server/uploads/` and served exclusively through `GET /api/uploads/:filename` after verifying JWT cookie and ownership/staff role.
- **Legacy PHP Password Compatibility**: `User.comparePassword()` normalizes migrated PHP `$2y$` bcrypt hashes and transparently upgrades them to native hashes on login.
- **Working Forgot / Reset Password**: Generates SHA-256 hashed single-use reset tokens expiring in 30 minutes.
- **Race-Free IDs**: Atomic MongoDB `Counter` collection generates `SHSYYYYNNNNN` and `SOSYYYYNNNNN` IDs safely under concurrency.
- **Validated Links & Inputs**: Zod schemas validate every API request; safety resource URLs allow only `http://` or `https://`.

---

## Project Structure

```text
SheShield/
├── package.json            # Root convenience scripts
├── README.md
├── server/
│   ├── .env.example
│   ├── uploads/            # Private evidence storage (gitignored)
│   └── src/
│       ├── index.js        # Express + Socket.io entry
│       ├── config/         # env, MongoDB, Nodemailer
│       ├── models/         # User, Complaint, SosAlert, EmergencyContact, SafetyResource, Counter, PasswordResetToken
│       ├── middleware/     # JWT cookie auth, RBAC, Multer, Zod, rate limit, error handler
│       ├── services/       # idService, storageService (Cloudinary-ready), emailService
│       ├── socket/         # Authenticated Socket.io rooms
│       ├── controllers/
│       ├── validators/
│       ├── routes/
│       └── seed/seed.js
└── client/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── api/            # Axios instance (withCredentials)
        ├── config/         # Brand assets, constants, helpers
        ├── context/        # Auth, Socket, Toast
        ├── components/     # layout, ui, sos, complaints
        └── pages/          # public, student, staff
```

---

## Swapping Local Disk Storage to Cloudinary

File persistence is isolated inside `server/src/services/storageService.js` and `server/src/middleware/upload.js`. To migrate to Cloudinary later:
1. Install `cloudinary` in `server/`.
2. Upload buffers in `storageService.js` and store the Cloudinary `public_id` in `complaint.images[].filename`.
3. Update `server/src/controllers/uploadController.js` to redirect or stream from a signed Cloudinary URL after the same JWT/role authorization check.
