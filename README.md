# CampusGear — Sports & Equipment Management System

**Course:** TICT3153 — Software Engineering (ICT Expo 5.0 Individual Project)  
**Author:** P.W.M.D.T. Weerasooriya (`2022/ICTS/93`)

CampusGear is a mobile-first, full-stack web application built with **Next.js (App Router)**, **React**, **Tailwind CSS**, **Prisma**, and **MongoDB**. It replaces manual logbooks and ad-hoc WhatsApp groups for university sports teams.

---

## Core Features Implemented

1. **Role-Based Authentication & Access Control**
   - Supports **Student-Athletes (`PLAYER`)**, **Team Captains (`CAPTAIN`)**, **Coaches (`COACH`)**, and **Equipment Managers (`ADMIN`)**.
   - Signed HTTP-only JWT session cookies (`jose`) + `bcryptjs` password hashing.
2. **Equipment Inventory Management**
   - Track items by asset code (`VB-001`, `CR-KIT-01`), sport, category, storage location, available vs. total units, and condition (`GOOD`, `MINOR_WEAR`, `DAMAGED`, `MISSING_UNUSABLE`).
   - Captains, Coaches, and Equipment Managers can add gear and mark repaired items back to `AVAILABLE`.
3. **Borrow / Return Tracking & Accountability Rules**
   - Borrow requests link to a borrower, expected return deadline, and optional practice session.
   - Automatic **Overdue** detection flags late items, generates return reminder notifications, and applies a temporary **borrow restriction** (without monetary fines) until cleared by a Coach, Captain, or Equipment Manager.
   - Returns require a **Condition Check** (`Good`, `Minor Wear`, `Damaged`, `Missing/Unusable`), optional notes, and optional supporting photo. Damaged/unusable returns update availability to `UNDER_REPAIR` / `UNAVAILABLE` and alert Coaches & Equipment Managers.
4. **Practice Session Scheduling & Attendance Workflow**
   - Coaches and Captains schedule sessions and auto-notify team players.
   - Players can submit a **Self Check-In** (`PRESENT` / `LATE`), which remains unconfirmed until verified by a Coach or Captain.
   - Coaches/Captains can mark `PRESENT`, `LATE`, `ABSENT`, or `EXCUSED`, confirm self check-ins, and **Finalize Attendance** to lock session summaries.
5. **Realistic Visuals, Smooth Fades & Reports**
   - Real local sports photography in `public/images/` (works reliably offline and online) with smooth fade-in transitions and high-contrast overlays.
   - Customized dashboards for each role, mobile bottom-tab navigation, in-app notification drawer, printable reports, and CSV inventory export.

> **Out-of-Scope Boundaries Respected:** No online payments/monetary fines, no external university ERP integration, no native mobile app, and no clinical medical/injury tracking.

---

## Folder Structure

```text
├── prisma/
│   ├── schema.prisma          # MongoDB Prisma schema (User, Equipment, BorrowRecord, PracticeSession, AttendanceRecord, Notification)
│   └── seed.ts                # Demo accounts, equipment, sessions, borrows & alerts
├── public/images/             # Local realistic sports photography assets (.jpg)
├── src/
│   ├── app/
│   │   ├── api/               # REST Route Handlers (auth, equipment, borrows, sessions, attendance, dashboard, notifications, users)
│   │   ├── dashboard/         # Role-based dashboard
│   │   ├── inventory/         # Equipment catalog, search, filters & borrow modal
│   │   ├── borrows/           # Active/overdue/history & return condition inspection
│   │   ├── sessions/          # Practice schedule & [id] 3-step attendance workflow
│   │   ├── reports/           # Printable & CSV summary reports
│   │   ├── team/              # Team roster & borrow restriction clearance
│   │   ├── login/ & register/ # Authentication pages + 1-tap demo role login
│   ├── components/            # Modular UI components & AppShell (mobile bottom bar + desktop sidebar)
│   └── lib/                   # Auth helpers, Prisma singleton, business rules & Zod validators
└── tests/                     # Automated Vitest unit & rule verification tests
```

---

## Connecting MongoDB & Running Locally

1. **Install dependencies** (already installed if running in this workspace):
   ```bash
   npm install
   ```
2. **Paste your MongoDB connection link into `.env`**:
   Open `.env` in the project root and replace `DATABASE_URL` with either:
   - **MongoDB Atlas (Free Cloud Database):**
     ```env
     DATABASE_URL="mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/campusgear?retryWrites=true&w=majority"
     ```
   - **Local MongoDB Server / Compass:**
     ```env
     DATABASE_URL="mongodb://127.0.0.1:27017/campusgear"
     ```
3. **Push indexes & seed sample data into MongoDB:**
   ```bash
   npm run db:setup
   ```
4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

5. **Run automated tests:**
   ```bash
   npm test
   ```

---

## Demo Accounts (Password: `campus123`)

| Role | Name | Email |
| :--- | :--- | :--- |
| Equipment Manager (`ADMIN`) | K. Perera | `admin@campusgear.edu` |
| Team Coach (`COACH`) | Coach R. Fernando | `coach@campusgear.edu` |
| Team Captain (`CAPTAIN`) | P.W.M.D.T. Weerasooriya | `captain@campusgear.edu` |
| Student-Athlete (`PLAYER`) | A. Silva | `player@campusgear.edu` |
| Restricted Athlete (`PLAYER`) | N. Jayawardena | `player2@campusgear.edu` |

---

## Deploying to Vercel / Cloud Hosting

1. Create a free **MongoDB Atlas** cluster and allow network access (`0.0.0.0/0` for Vercel serverless functions).
2. Add `DATABASE_URL` (your `mongodb+srv://...` URI) and a secure `AUTH_SECRET` in your Vercel Project Environment Variables.
3. Run `npx prisma db push` and `npm run db:seed` once against your Atlas URI.
4. Deploy with `npm run build` (`prisma generate && next build`).
