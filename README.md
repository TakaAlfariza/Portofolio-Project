# ALFARIZA — Interactive Portfolio & CMS Platform

Personal IT & Software Engineering portfolio and integrated Admin CMS built with **React 18**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Node.js (Express)**, **Sharp**, and **Supabase** (PostgreSQL, Auth, Storage).

## Features

- **Public Portfolio (`/`)**
  - Interactive IT terminal preloader (`alfariza@sys-boot:~`) with skip action
  - Glassmorphism floating capsule navbar with bilingual **`ID | EN`** switcher
  - Diagonal **ALFARIZA** hero display with overlapping portrait and hover-pausing diagonal marquee
  - Two-column **About Me** with extensible dynamic role badges, role highlight cards, and CV PDF download
  - **Technical Skills** (3-column desktop grid), **Work Experience** timeline, **Featured Projects** (4-column grid + detail modal), **Contact** form, and **Available for Work** floating badge
- **Admin CMS (`/admin/login`, `/admin`)**
  - JWT-protected admin routes (Supabase Auth or local salted `scrypt` auth driver)
  - Direct file uploads with automatic `.webp` compression (`<= 1200px`) via `sharp` and orphan asset cleanup
  - CRUD management for Profile & Media, extensible Role Badges, Role Highlights, Technical Skills, Work Experiences, Projects (Published/Draft), and Contact Inbox

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, `react-i18next`, Lucide React
- **Backend:** Node.js, Express, TypeScript, Multer, Sharp, Zod, Supabase JS SDK
- **Database & Storage:** Supabase (PostgreSQL + RLS + Auth + Storage bucket `portfolio-assets`)

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   cd server && npm install
   ```

2. **Configure environment (`server/.env`):**
   Copy `server/.env.example` to `server/.env` and configure either:
   - `DATA_DRIVER=local` (local JSON database + disk storage), or
   - `DATA_DRIVER=supabase` with your `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `ADMIN_USER_ID`.

3. **Run database migrations (for Supabase mode):**
   Execute the SQL files in `supabase/migrations/` (`001_initial_schema.sql`, `002_add_role_badge_options.sql`, `003_grant_table_permissions.sql`) and `supabase/seed.sql` inside the Supabase SQL Editor.

4. **Start development servers:**
   ```bash
   # Terminal 1 — Backend API (http://localhost:4000)
   npm run dev:server

   # Terminal 2 — Frontend Vite (http://localhost:5173)
   npm run dev
   ```

5. **Run backend tests:**
   ```bash
   npm run test:server
   ```
