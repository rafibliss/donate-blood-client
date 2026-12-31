# BloodDrop

A full-stack blood donation platform connecting donors and recipients across Bangladesh with role-based coordination, community funding, and AI-assisted donor guidance.

- **Live Frontend:** https://blood-donation-client-steel.vercel.app
- **Live Backend API:** https://blood-donation-server-kappa-one.vercel.app

### Admin Credentials (For Evaluation)
- **Email:** `farhana.donor@blooddrop.test`
- **Password:** `Test1234!`

---

## Purpose

BloodDrop streamlines blood donation activities across Bangladesh by making it easy to publish urgent blood requests, search verified donors by blood group and location, coordinate donation fulfillment through role-based dashboards, and support community blood drives through transparent funding.

---

## Key Features

- **Role-Based Access Control:** Supports `donor`, `volunteer`, and `admin` roles with `active` / `blocked` status enforcement on the backend.
- **Public Donation Requests & Private Details:** Public `/donation-requests` lists `pending` requests only; clicking **View** opens the private details page with a **Donate** modal that captures donor info and transitions status to `inprogress`.
- **Donation Status Lifecycle:** Full workflow from `pending` → `inprogress` → `done` or `canceled`, with action controls shown only when applicable.
- **Responsive Sidebar Dashboard:**
  - **Profile (`/dashboard/profile`):** Read-only by default with an **Edit** toggle; email is permanently locked.
  - **Donor Home & Requests:** Welcome banner, up to 3 recent requests, and a paginated, status-filtered **My Donation Requests** table.
  - **Admin Controls:** Platform statistics (total donors, total funding, total requests), user management (block/unblock, promote to volunteer/admin), and full donation request management.
  - **Volunteer Controls:** View/filter all donation requests and update donation status only.
- **Public Donor Search (`/search`):** Filter donors by blood group, district, and upazila (`nuhil/bangladesh-geocode`), kept empty by default until **Search** is clicked.
- **Community Funding (`/funding`):** Integrated with **Stripe Checkout** to accept contributions, display a paginated funding ledger, and update live total funding stats.
- **AI-Powered Blood Donation Chatbot:** Powered by **Google Gemini** (`@google/genai`), answering questions on donor eligibility, preparation, donation process, and aftercare with a medical advice disclaimer.
- **Authentication & Security:** **BetterAuth** with MongoDB Adapter and **JWT** verification (`Authorization: Bearer <token>`) protecting private APIs (email verification and social login omitted for streamlined evaluation).

---

## Tech Stack & Modular Architecture

- **Frontend (`blood-client`):** Next.js (App Router), React, TypeScript, Tailwind CSS, deployed on Vercel.
- **Backend (`blood-server`):** Express.js, TypeScript (modular `config`, `middlewares`, `utils`, and `modules/{user,donationRequest,dashboard,funding,chatbot}`), MongoDB (Mongoose + native driver for BetterAuth), deployed on Vercel.
- **Services:** ImgBB (avatar uploads), Stripe (checkout & payment confirmation), Google Gemini API (chatbot).

---

## NPM Packages Used

### Client (`blood-client`)
- `next`, `react`, `react-dom`
- `tailwindcss`, `@tailwindcss/turbopack`
- `typescript`, `@types/node`, `@types/react`, `@types/react-dom`
- `eslint`, `eslint-config-next`, `babel-plugin-react-compiler`

### Server (`blood-server`)
- `express`, `cors`, `dotenv`
- `better-auth`, `jsonwebtoken`
- `mongodb`, `mongoose`
- `stripe`, `@google/genai`
- `typescript`, `tsx`, `@types/express`, `@types/cors`, `@types/jsonwebtoken`, `@types/node`

---

## Local Setup

### 1. Backend (`blood-server`)

```bash
cd blood-server
npm install
```

Create `.env` using `.env.example` and configure:
`PORT`, `CLIENT_URL`, `SERVER_URL`, `MONGODB_URI`, `BETTER_AUTH_SECRET`, `JWT_SECRET`, `STRIPE_SECRET_KEY`, `GEMINI_API_KEY`

```bash
npm run dev
```

### 2. Frontend (`blood-client`)

```bash
cd blood-client
npm install
```

Create `.env.local` using `.env.example` and configure:
`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_IMGBB_API_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`

```bash
npm run dev
```
