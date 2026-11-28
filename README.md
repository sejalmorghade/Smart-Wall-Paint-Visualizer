# WallPalette — Smart Wall Paint Visualizer

**Tagline:** *"Visualize Your Space. Choose Your Shade."*
**Stack:** MERN (MongoDB, Express.js, React.js + Vite, Node.js, HTML5 Canvas API)

---

## 1. Project Overview
WallPalette is a web-based room paint visualization application built for homeowners, interior designers, painters, paint retailers, and administrators. Users can upload room photographs (JPG/PNG), manually select one or more wall regions using Brush or Polygon tools, apply paint colours or repeating patterns with adjustable opacity and finishes, compare Before/After results, and save or download full-resolution painted designs.

## 2. Key Features (Phase 1)
- **Authentication & Role-Based Access:** Public registration (User role only), secure login via `bcrypt` + `HttpOnly` JWT cookies, CSRF protection, and separate User and Admin interfaces.
- **Room Image Upload:** JPG/PNG upload validated by extension, MIME type, binary magic bytes, file size, and pixel dimensions; stored in Cloudinary (with local development fallback when credentials are unset).
- **Manual Wall Selection (HTML5 Canvas):** Brush and Polygon selection tools storing normalized `(0..1)` coordinates relative to original image dimensions, with multi-region support for dual-tone walls, undo, and editing.
- **Colour & Pattern Preview:** Region-wise solid paint colours, compatible finishes, repeating basic patterns (`createPattern()`), adjustable opacity (`0–1`), Before/After & side-by-side comparison, multiple design trials rendered from the unchanged original image, independent saved design versions, and full-resolution PNG export/download.
- **Admin Portal:** KPI Analytics Dashboard (4 approved KPIs), Paint Colour CRUD with reference-integrity deactivation, Pattern/Design CRUD, Recorded User Activity, Read-only Saved Designs Overview, and System Configurations.

## 3. Project Structure
```text
Smart-Wall-Paint-Visualizer/
├── backend/
│   ├── config/         # Environment & MongoDB connection
│   ├── controllers/    # Auth, Projects, Colors, Patterns, Admin, Feedback
│   ├── middleware/     # JWT auth, role checks, CSRF, rate limiter, upload & error handling
│   ├── models/         # 7 Mongoose models (User, Project, Color, Pattern, SystemConfig, UserSession, UserFeedback)
│   ├── routes/         # Express REST API routes under /api
│   ├── services/       # Config, Cloudinary/local media storage, session tracking
│   ├── validators/     # Input, coordinate, and paint-settings validation
│   ├── utils/          # API responses, defaults, admin/catalogue seed script
│   ├── tests/          # Backend Vitest + Supertest tests
│   ├── app.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/ # Logo, DisclaimerBanner
│   │   ├── context/    # AuthContext
│   │   ├── layouts/    # PublicLayout, UserLayout, AdminLayout
│   │   ├── pages/      # All 13 User, Public, and Admin pages
│   │   ├── routes/     # ProtectedRoute & PublicOnlyRoute
│   │   ├── services/   # Axios client with CSRF & media URL resolution
│   │   ├── styles/     # Design tokens & responsive CSS3
│   │   ├── utils/      # HTML5 Canvas selection, compositing, and export engine
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tests/          # Frontend Canvas coordinate tests
│   └── vite.config.js
├── package.json
├── README.md
└── .gitignore
```

## 4. Environment Variables

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and configure:
- `NODE_ENV` (`development` or `production`)
- `PORT` (`5000`)
- `MONGODB_URI` (e.g. `mongodb://127.0.0.1:27017/wallpalette`)
- `JWT_SECRET` (strong random secret)
- `JWT_EXPIRES_IN` (`7d`)
- `FRONTEND_URL` (`http://localhost:5173`)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` *(optional locally; uses `backend/uploads/` fallback when omitted)*
- `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` *(for initial Admin provisioning via `npm run seed`)*

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:
- `VITE_API_BASE_URL` (`http://localhost:5000/api` or `/api` with Vite proxy)

## 5. Installation & Run Instructions

```bash
# 1. Install all dependencies
npm run install:all

# 2. Configure backend/.env and frontend/.env from .env.example files
# 3. Ensure MongoDB is running, then seed initial Admin, SystemConfigs, and starter catalogue:
npm --prefix backend run seed

# 4. Start backend (http://localhost:5000) and frontend (http://localhost:5173)
npm run dev:backend
npm run dev:frontend
```

## 6. Testing & Production Build

```bash
# Run backend tests
npm run test:backend

# Run frontend tests
npm run test:frontend

# Build frontend for production
npm run build:frontend
```

## 7. Important Limitations & Deferred Enhancements
- Visual previews are approximate digital representations; actual paint results depend on room lighting, wall texture, and screen calibration.
- Phase 1 uses manual Brush and Polygon wall selection only.
- Excluded / deferred beyond Phase 1: AI automatic wall detection, AR/VR preview, 3D room modeling, day/night lighting simulation, mobile apps, and direct paint purchasing/payments.
