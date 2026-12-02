# WanderPlan – Travel Itinerary Planner & Shared Budget Tracking

[![Node.js Version](https://img.shields.io/badge/Node.js-v18%2B-green.svg)](https://nodejs.org/)
[![React Version](https://img.shields.io/badge/React-18-blue.svg)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-4.21-lightgrey.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-brightgreen.svg)](https://mongoosejs.com/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-38bdf8.svg)](https://tailwindcss.com/)
[![Leaflet](https://img.shields.io/badge/Leaflet-OpenStreetMap-199900.svg)](https://leafletjs.com/)

A modern, full-stack, responsive web application for creating trips, planning daily activities, managing budgets, collaborating with friends via role-based access control, and exporting itineraries to PDF.

---

## Table of Contents:-

- [Key Features](#key-features)
- [Architecture & Tech Stack](#architecture--tech-stack)
- [Project Directory Structure](#project-directory-structure)
- [Database Models](#database-models)
- [API Endpoints Reference](#api-endpoints-reference)
- [Security & Role-Based Access Control (RBAC)](#security--role-based-access-control-rbac)
- [Node.js Fundamentals Implementation](#nodejs-fundamentals-implementation)
- [Getting Started & Local Installation](#getting-started--local-installation)
- [Running Automated Tests](#running-automated-tests)
- [Seeding Sample Data](#seeding-sample-data)
- [Deployment Guide](#deployment-guide)

---

## Key Features

1. **User Authentication & Profiles**:
   - Secure JWT token-based authentication with bcrypt password hashing.
   - Profile management with dynamic avatars.

2. **Trip & Itinerary Management**:
   - Select destination, start date, and end date.
   - **Automatic generation of itinerary days** based on travel duration.
   - Set currency, overall trip budget, and customizable cover photos.

3. **Activity Planning with Drag & Drop**:
   - Schedule activities with time, category, location, cost, notes, and coordinates.
   - HTML5 **drag-and-drop** reordering of activities within days and moving across days.

4. **Interactive Leaflet Map**:
   - OpenStreetMap tiles with custom **numbered pin markers** for the selected itinerary day.
   - Popups with activity title, time, category, cost, and location.

5. **Real-Time Budget Tracking**:
   - Tracks total budget, planned expenses, remaining balance, and utilization percentage.
   - Visual warnings and alerts when approaching or exceeding budget limits.
   - Interactive charts using **Recharts**:
     - Category expense breakdown (Donut/Pie Chart).
     - Daily planned spending breakdown (Bar Chart).

6. **Collaboration & Permissions**:
   - Invite travel companions by email address with **Editor** or **Viewer** roles.
   - Token-based invitation workflow with 1-click acceptance.
   - Role-based permissions:
     - **Owner**: Full administrative control (edit, delete trip, manage invites).
     - **Editor**: Can add, update, reorder activities, and manage packing items.
     - **Viewer**: Read-only access to itinerary, map, and budget.

7. **Public Shareable Itinerary**:
   - One-click toggle for public/private sharing.
   - Unique, obfuscated share token link (`/share/:shareToken`) allowing anonymous read-only access.

8. **Luggage Packing Checklist**:
   - Add packing items with category badges.
   - Toggle packed/unpacked status with a live progress bar.
   - Filter items by All, To Pack, and Packed.

9. **Server-Side PDF Streaming**:
   - Node.js PDFKit stream pipeline (`GET /api/trips/:id/itinerary.pdf`).
   - Clean, branded layout containing trip overview, daily schedule, notes, and checklist.

---

## Architecture & Tech Stack

### Frontend
- **React 18** (Vite build tool)
- **React Router DOM v7** (Declarative client-side routing & protected routes)
- **Tailwind CSS** (Custom theme, responsive utilities, and soft card styling)
- **Axios** (Centralized API client with JWT interceptors)
- **Leaflet & React-Leaflet** (Interactive maps & numbered markers)
- **Recharts** (Donut and bar charts)
- **Lucide React** (Modern SVG icon system)

### Backend
- **Node.js (v18+)** (ES Modules: `import`/`export`)
- **Express.js** (REST API architecture, route modularization)
- **JSON Web Tokens (`jsonwebtoken`)** (Stateless authentication)
- **`bcryptjs`** (Salted password hashing)
- **`pdfkit`** (Document generation piped directly through HTTP response streams)
- **`morgan` & `cors`** (Request logging and cross-origin resource sharing)

### Database
- **MongoDB** with **Mongoose**
- **Dual Mode Connectivity**:
  - Automatically connects to `MONGODB_URI` (MongoDB Atlas or local daemon).
  - **Zero-Config Fallback**: Spins up an embedded `mongodb-memory-server` if no database URI is supplied, allowing immediate local testing without setup!

---

## Project Directory Structure

```
travel-itinerary-planner/
├── client/                     # Frontend React (Vite)
│   ├── public/
│   ├── src/
│   │   ├── api/                # Axios instance & interceptors
│   │   ├── components/         # Reusable UI components
│   │   │   ├── ActivityCard.jsx
│   │   │   ├── ActivityModal.jsx
│   │   │   ├── BudgetTracker.jsx
│   │   │   ├── ConfirmModal.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── InviteModal.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── PackingList.jsx
│   │   │   ├── ShareModal.jsx
│   │   │   └── TripMap.jsx
│   │   ├── context/            # AuthContext (user, login, register, logout)
│   │   ├── pages/              # Application pages
│   │   │   ├── CreateTripPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── HomePage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── NotFoundPage.jsx
│   │   │   ├── PublicTripPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── TripDetailsPage.jsx
│   │   ├── App.jsx             # Route definitions & guards
│   │   ├── index.css           # Tailwind & custom Leaflet styling
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                     # Backend Node.js / Express
│   ├── config/
│   │   └── db.js               # MongoDB & MongoMemoryServer fallback
│   ├── controllers/            # Controller business logic
│   │   ├── activityController.js
│   │   ├── authController.js
│   │   ├── budgetController.js
│   │   ├── inviteController.js
│   │   ├── packingController.js
│   │   ├── pdfController.js
│   │   ├── publicController.js
│   │   └── tripController.js
│   ├── middleware/             # Middlewares
│   │   ├── auth.js             # JWT verification
│   │   ├── errorHandler.js     # Centralized error handler
│   │   └── tripAuth.js         # Role-based access control (Owner/Editor/Viewer)
│   ├── models/                 # Mongoose Data Models
│   │   ├── Activity.js
│   │   ├── Invite.js
│   │   ├── PackingItem.js
│   │   ├── Trip.js
│   │   └── User.js
│   ├── routes/                 # Express API Routes
│   │   ├── activityRoutes.js
│   │   ├── authRoutes.js
│   │   ├── inviteRoutes.js
│   │   ├── publicRoutes.js
│   │   └── tripRoutes.js
│   ├── scripts/
│   │   ├── seed.js             # Comprehensive database seeder
│   │   └── testApi.js          # Automated end-to-end API test suite (20 tests)
│   ├── services/
│   │   └── pdfService.js       # PDFKit stream generator
│   ├── utils/
│   │   └── tripEventEmitter.js # Node.js EventEmitter audit logging
│   ├── .env.example
│   ├── package.json
│   └── server.js               # Express application entrypoint
│
├── .gitignore
├── .env.example
├── README.md
└── package.json                # Root package for concurrently running client & server
```

---

## Database Models

### 1. User
- `name`: String, required.
- `email`: String, required, unique, lowercase, indexed.
- `passwordHash`: String, bcrypt hashed.
- `avatarUrl`: String.

### 2. Trip
- `ownerId`: ObjectId ref `User`, required, indexed.
- `title`: String, required.
- `destination`: String, required.
- `startDate`: Date, required.
- `endDate`: Date, required.
- `currency`: String (default `'USD'`).
- `budget`: Number (default `0`).
- `coverUrl`: String.
- `collaborators`: Array of `{ user: ObjectId ref 'User', role: 'owner'|'editor'|'viewer', joinedAt: Date }`.
- `shareToken`: String, unique, sparse.
- `isPublic`: Boolean (default `false`).
- Virtual: `durationDays` (calculated as `Math.ceil((endDate - startDate) / 1000*60*60*24) + 1`).

### 3. Activity
- `tripId`: ObjectId ref `Trip`, required, indexed.
- `dayNumber`: Number, required (e.g. 1, 2, 3...).
- `order`: Number, default `0`.
- `title`: String, required.
- `category`: Enum (`Sightseeing`, `Food & Dining`, `Transport`, `Flight`, `Lodging`, `Activity`, `Shopping`, `Other`).
- `time`: String (e.g. `"10:30"`).
- `location`: String.
- `coordinates`: `{ lat: Number, lng: Number }`.
- `cost`: Number (default `0`).
- `notes`: String.

### 4. Invite
- `tripId`: ObjectId ref `Trip`, required, indexed.
- `email`: String, required, lowercase.
- `role`: Enum (`'editor'`, `'viewer'`).
- `token`: String, unique (crypto random bytes).
- `status`: Enum (`'pending'`, `'accepted'`, `'declined'`).
- `expiresAt`: Date (defaults to 7 days from creation).

### 5. PackingItem
- `tripId`: ObjectId ref `Trip`, required, indexed.
- `label`: String, required.
- `isPacked`: Boolean (default `false`).
- `category`: String (default `'General'`).

---

## API Endpoints Reference

### Authentication
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new user account | No |
| `POST` | `/api/auth/login` | Authenticate and obtain JWT token | No |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | Yes |

### Trips
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| `GET` | `/api/trips` | Get all trips user owns or collaborates on | Authenticated |
| `POST` | `/api/trips` | Create a new trip (auto-generates days) | Authenticated |
| `GET` | `/api/trips/:id` | Get trip details, activities, packing items | Owner / Editor / Viewer |
| `PUT` | `/api/trips/:id` | Update trip title, dates, budget, or cover | Owner / Editor |
| `DELETE` | `/api/trips/:id` | Delete trip and cascade child resources | Owner Only |

### Activities
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| `POST` | `/api/trips/:id/activities` | Add activity to day | Owner / Editor |
| `PUT` | `/api/activities/:id` | Update existing activity | Owner / Editor |
| `DELETE` | `/api/activities/:id` | Delete activity | Owner / Editor |
| `PATCH` | `/api/trips/:id/activities/reorder` | Bulk reorder activities across days | Owner / Editor |

### Budget & Analytics
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| `GET` | `/api/trips/:id/budget` | Budget metrics, category & daily breakdowns | Owner / Editor / Viewer |

### Luggage Packing
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| `GET` | `/api/trips/:id/packing` | List packing checklist items | Owner / Editor / Viewer |
| `POST` | `/api/trips/:id/packing` | Add packing item | Owner / Editor |
| `PUT` | `/api/trips/:id/packing/:itemId` | Toggle packed status or rename | Owner / Editor |
| `DELETE` | `/api/trips/:id/packing/:itemId` | Delete packing item | Owner / Editor |

### Collaboration & Invitations
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| `POST` | `/api/trips/:id/invites` | Invite user by email as Editor or Viewer | Owner Only |
| `GET` | `/api/trips/:id/invites` | List active pending invites for trip | Owner / Editor |
| `GET` | `/api/invites/my-pending` | List pending invitations for logged-in user | Authenticated |
| `POST` | `/api/invites/:token/accept` | Accept trip invitation | Authenticated |

### Public Sharing
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| `PATCH` | `/api/trips/:id/share` | Toggle public/private itinerary access | Owner Only |
| `GET` | `/api/public/trips/:shareToken` | Public read-only itinerary view | None (Anonymous) |

### PDF Export
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| `GET` | `/api/trips/:id/itinerary.pdf` | Streamed itinerary PDF document | Owner / Editor / Viewer |

---

## Security & Role-Based Access Control (RBAC)

1. **Authentication Gate**:
   - `protect` middleware decodes JWT bearer tokens, looks up user identity, and attaches `req.user`.

2. **Trip Authorization & RBAC**:
   - `requireTripRole(rolesAllowed)` verifies that the user is either the trip owner or has an accepted role in `trip.collaborators`.
   - **No ID Tampering**: Users cannot view or modify another user's private trip by manipulating the URL ID. Doing so results in `403 Forbidden` or `404 Not Found`.
   - **Role Hierarchy**:
     - **Owner**: Full access. Can delete trips, change budget/dates, and send collaborator invitations.
     - **Editor**: Can manage activities, reorder schedule, and update packing checklist. Cannot delete the trip.
     - **Viewer**: Read-only access to itinerary, map, and budget breakdown.

3. **Public Sharing Boundary**:
   - Read-only public access is guarded by a cryptographically random `shareToken` and `isPublic: true`.
   - Write operations (`POST`, `PUT`, `DELETE`) are strictly disallowed without credentials.

---

## Node.js Fundamentals Implementation

This project implements core Node.js concepts:

1. **ES Modules**: Standardized `import` / `export` syntax with `"type": "module"` in `package.json`.
2. **Streams & Buffers**: `pdfService.js` constructs a PDFKit document stream and pipes it directly into the Express `res` writable stream (`doc.pipe(outputStream)`), minimizing memory overhead.
3. **Events & EventEmitter**: `server/utils/tripEventEmitter.js` emits and handles system-wide audit and lifecycle events (`trip:created`, `trip:deleted`, `activity:added`, `activity:reordered`, `invite:sent`, `invite:accepted`).
4. **Path & File URL**: Cross-platform path resolution using Node's `path` and `url.fileURLToPath`.
5. **Process & Signal Handling**: Graceful shutdown handles `SIGINT` and `SIGTERM` signals, disconnecting Mongoose and closing HTTP listeners cleanly.
6. **Async/Await & Promises**: Clean asynchronous control flow across database operations, bulk writes, and external streams.

---

## Getting Started & Local Installation

### Prerequisites
- **Node.js** (v18.0.0 or higher)
- **npm** (v9.0.0 or higher)

### 1. Clone & Install Dependencies

From the project root:

```bash
# Install root, backend, and frontend dependencies in one command
npm run install:all
```

Or install individually:
```bash
npm install
cd server && npm install
cd ../client && npm install
cd ..
```

### 2. Environment Variables Configuration

Create a `.env` file in `server/.env` (or copy from `server/.env.example`):

```bash
PORT=5000
NODE_ENV=development

# Leave blank to use zero-config embedded MongoMemoryServer automatically!
# Or provide your MongoDB Atlas connection string:
MONGODB_URI=

JWT_SECRET=wanderplan_secure_jwt_secret_token_development_2026
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 3. Run the Development Server

From the project root directory, run:

```bash
npm run dev
```

This starts both:
- **Backend API**: `http://localhost:5000`
- **Frontend Client**: `http://localhost:5173`

---

## Seeding Sample Data

To populate the database with demo users, realistic trips (Tokyo & Amalfi Coast), scheduled day-by-day activities, geocoded map coordinates, and packing items, run:

```bash
npm --prefix server run seed
```

**Pre-configured Demo Accounts:**
- **Alice (Owner)**: `alice@example.com` | Password: `password123`
- **Bob (Editor)**: `bob@example.com` | Password: `password123`
- **Charlie (Viewer)**: `charlie@example.com` | Password: `password123`

*(You can also click the 1-click demo login buttons directly on the `/login` screen)*

---

## Running Automated Tests

A dedicated end-to-end integration test suite is included in `server/scripts/testApi.js`. It validates 20 individual API assertions across auth, RBAC, reordering, budget calculations, public tokens, and PDF streaming:

```bash
npm run test:api
```

Expected output:
```
===============================================
   STARTING AUTOMATED END-TO-END API SUITE     
===============================================
  [PASS] GET /api/health
  [PASS] POST /api/auth/register
  [PASS] POST /api/auth/login
  [PASS] GET /api/auth/me
  [PASS] POST /api/trips (Create Trip)
  [PASS] GET /api/trips (List trips)
  [PASS] POST /api/trips/:id/activities (Add Activity)
  [PASS] POST /api/trips/:id/activities (Add Second Activity)
  [PASS] PATCH /api/trips/:id/activities/reorder
  [PASS] GET /api/trips/:id/budget (Calculated 110 + 65 = 175 CHF)
  [PASS] POST /api/trips/:id/packing (Add Packing item)
  [PASS] PUT /api/trips/:id/packing/:itemId (Toggle Packed)
  [PASS] PATCH /api/trips/:id/share (Enable Public Share)
  [PASS] GET /api/public/trips/:shareToken (Anonymous Public Itinerary Read)
  [PASS] GET /api/trips/:id/itinerary.pdf (Streamed PDF Kit Document)
  [PASS] SECURITY: Non-collaborator blocked from deleting another user’s trip (403 Forbidden)
  [PASS] POST /api/trips/:id/invites (Send Invite)
  [PASS] POST /api/invites/:token/accept (Accept Invite)
  [PASS] RBAC: Accepted Editor can add activities to collaborated trip
  [PASS] RBAC: Editor forbidden from deleting trip (Only Owner permitted)
===============================================
  API TEST SUMMARY: 20 PASSED | 0 FAILED
===============================================
```

---

## Deployment Guide

### Frontend Deployment (Vercel / Netlify)
1. Push project to GitHub.
2. Link repository to **Vercel** or **Netlify**.
3. Set **Root Directory** to `client`.
4. Set **Build Command** to `npm run build`.
5. Set **Output Directory** to `dist`.
6. Add Environment Variable:
   - `VITE_API_URL`: Your deployed backend URL (e.g. `https://wanderplan-api.onrender.com/api`).

### Backend Deployment (Render / Railway)
1. Create a Web Service pointing to your repository.
2. Set **Root Directory** to `server`.
3. Set **Build Command** to `npm install`.
4. Set **Start Command** to `npm start`.
5. Configure Environment Variables in the service settings:
   - `NODE_ENV`: `production`
   - `PORT`: `5000` (or leave default assigned by platform)
   - `MONGODB_URI`: `mongodb+srv://<username>:<password>@cluster0.mongodb.net/wanderplan?retryWrites=true&w=majority`
   - `JWT_SECRET`: Secure 64-character random string.
   - `CLIENT_URL`: Your deployed frontend URL (e.g. `https://wanderplan.vercel.app`).

### Production Full-Stack Single-Port Deployment
The Express server in `server/server.js` is already configured to automatically serve the production build from `client/dist` when present. You can build both and run `npm start` to serve the entire app on a single port!
