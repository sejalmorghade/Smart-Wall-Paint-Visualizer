# WallPalette — Developer Documentation

**Project:** WallPalette — Smart Wall Paint Visualizer
**Stack:** MERN (MongoDB, Express.js, React.js with Vite, Node.js)
**Scope:** Phase 1
**Version:** 1.0.0

---

## 1. Project Overview and Technology Stack

WallPalette is a web application for uploading room photographs, manually selecting wall regions, applying paint colours or patterns, previewing results, saving design versions, downloading generated images, and submitting feedback.

### Technology Stack


| Area            | Technology                                                                  |
| ----------------- | ----------------------------------------------------------------------------- |
| Frontend        | React.js, Vite, React Router, Axios                                         |
| UI and Canvas   | CSS, Lucide React, HTML5 Canvas API                                         |
| Backend         | Node.js, Express.js                                                         |
| Database        | MongoDB, Mongoose                                                           |
| Authentication  | JWT, bcryptjs, HttpOnly cookie                                              |
| Upload Handling | Multer, image-size                                                          |
| Security        | Helmet, CORS, CSRF double-submit cookie pattern, rate limiting              |
| Media           | Local persistent storage; Cloudinary optional for public catalogue patterns |
| Testing         | Vitest, Supertest                                                           |
| Deployment      | AWS EC2, Nginx, MongoDB Atlas, DuckDNS                                      |

The approved Phase 1 scope does not include AI wall detection, AR/VR, 3D rendering, lighting simulation, brightness adjustment, purchasing, payments, retailer integration, or native mobile applications.

## 2. Project Architecture

### 2.1 Frontend

The frontend is a React/Vite single-page application.

Responsibilities include:

- Rendering authentication, user, and administrator pages.
- Maintaining authenticated user state.
- Calling the REST API with credentials.
- Rendering protected routes.
- Sending the CSRF header for state-changing requests.
- Using HTML5 Canvas for region selection and painted previews.
- Creating original-resolution image downloads.

The frontend does not connect directly to MongoDB.

### 2.2 Backend

The backend is an Express REST API.

Responsibilities include:

- Validating requests.
- Managing JWT sessions.
- Enforcing role-based authorization.
- Handling MongoDB models and supported transactions.
- Processing image uploads.
- Storing and serving media.
- Applying CSRF and rate-limit protections.
- Returning consistent success and error JSON responses.
- Providing liveness and database-readiness health endpoints.

### 2.3 Database

MongoDB stores the following collections:

- `users`
- `projects`
- `colors`
- `patterns`
- `usersessions`
- `userfeedback`
- `systemconfigs`

Refer to `docs/DATABASE_SCHEMA.md` for complete field, index, and relationship details.

### 2.4 Media Storage

New room images and generated saved-design images are stored locally under the configured media root.

Public pattern/catalogue assets may use local storage or Cloudinary.

Private room and design paths are protected by backend authentication and owner/Admin authorization checks.

### 2.5 Request/Response Flow

1. React calls the Axios API client.
2. The browser includes credentials and, for state-changing requests, the CSRF header.
3. Express applies cookie parsing, CORS, CSRF, authentication, and route middleware as configured.
4. Route handlers call controllers.
5. Controllers validate input, read or write Mongoose models, and call services where needed.
6. Successful responses use the common `sendSuccess` JSON structure.
7. Errors use `AppError` or centralized Mongoose/error handling.
8. React extracts the API message or displays a local fallback message.

Common success response:

```json
{
  "success": true,
  "message": "Description",
  "data": {}
}
```

Common error response:

```json
{
  "success": false,
  "message": "Description",
  "errors": []
}
```

## 3. Repository Structure

The main repository structure is:

```text
Smart-Wall-Paint-Visualizer/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── utils/
│   ├── validators/
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── styles/
│   │   └── utils/
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── SRS_Original_Reference.md
│   ├── SRS_Final.md
│   ├── DATABASE_SCHEMA.md
│   ├── TESTING_VERIFICATION_REPORT.md
│   ├── USER_GUIDE.md
│   ├── DEVELOPER_DOCUMENTATION.md
│   └── DEPLOYMENT_GUIDE.md
├── screenshots/
│   └── deployment/
├── package.json
├── package-lock.json
└── README.md
```

### 3.1 Important Backend Files


| File or Folder          | Responsibility                                                                                                           |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `backend/server.js`     | Initializes media storage, connects MongoDB, creates the app, starts HTTP listening, and handles shutdown signals        |
| `backend/app.js`        | Configures Express, security headers, CORS, cookies, API routes, private media routes, health routes, and error handlers |
| `backend/config/env.js` | Loads and validates environment configuration                                                                            |
| `backend/config/db.js`  | Connects Mongoose to MongoDB                                                                                             |
| `backend/routes/`       | Declares REST routes and route-level authentication/role middleware                                                      |
| `backend/controllers/`  | Implements route behavior                                                                                                |
| `backend/models/`       | Defines Mongoose schemas and collections                                                                                 |
| `backend/services/`     | Contains session, configuration, and media storage logic                                                                 |
| `backend/middleware/`   | Contains authentication, CSRF, upload, rate limiting, and error handling                                                 |
| `backend/validators/`   | Contains request validation logic                                                                                        |
| `backend/tests/`        | Contains Vitest and Supertest test coverage                                                                              |

### 3.2 Important Frontend Files


| File or Folder                           | Responsibility                                                                  |
| ------------------------------------------ | --------------------------------------------------------------------------------- |
| `frontend/src/App.jsx`                   | Defines public, normal-user, and administrator routes                           |
| `frontend/src/context/AuthContext.jsx`   | Stores current user state and login/logout behavior                             |
| `frontend/src/routes/ProtectedRoute.jsx` | Redirects unauthenticated users and enforces allowed roles                      |
| `frontend/src/services/api.js`           | Axios configuration, CSRF header, and authentication-expiry subscriber handling |
| `frontend/src/pages/public/`             | Login and registration pages                                                    |
| `frontend/src/pages/user/`               | Dashboard, upload, wall selection, preview, and saved designs                   |
| `frontend/src/pages/admin/`              | Dashboard and administrator management pages                                    |
| `frontend/src/utils/canvasEngine.js`     | Canvas scaling, masking, painting, image loading, and export behavior           |
| `frontend/src/layouts/`                  | Public, user, and administrator layout shells                                   |

## 4. Development Environment Setup

### 4.1 Prerequisites

- Node.js and npm compatible with the project's package dependencies.
- MongoDB for backend integration tests and normal local application operation.
- Git for source-code version control.
- A code editor such as Visual Studio Code.

The repository does not declare an exact Node.js or npm version. Use a compatible current installation.

### 4.2 Install Dependencies

Open a terminal at the repository root and run:

```bash
npm run install:all
```

This root command installs dependencies for both the backend and frontend.

The command works in Windows PowerShell and Git Bash.

### 4.3 Start the Development Services

Start the backend in one terminal:

```bash
npm run dev:backend
```

Start the frontend in a separate terminal:

```bash
npm run dev:frontend
```

Keep both development services running while testing the application locally.

## 5. Environment Configuration

Backend configuration is loaded by `backend/config/env.js` from `backend/.env`.

Use the supplied `.env.example` files as configuration templates.

### 5.1 Backend Environment Variables


| Variable                | Required or Optional                                       | Purpose                                                                  |
| ------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `NODE_ENV`              | Optional in development; set to `production` in production | Enables production validation and secure cookie behavior                 |
| `PORT`                  | Optional                                                   | HTTP port; defaults to `5000`                                            |
| `MONGODB_URI`           | Required in production; development default exists         | MongoDB connection string                                                |
| `JWT_SECRET`            | Required in production                                     | Signs and verifies JWT authentication cookies                            |
| `JWT_EXPIRES_IN`        | Optional                                                   | JWT duration; defaults to `7d`                                           |
| `FRONTEND_URL`          | Optional                                                   | Allowed CORS origin and CSRF origin; defaults to `http://localhost:5173` |
| `CLOUDINARY_CLOUD_NAME` | Optional                                                   | Public catalogue Cloudinary cloud name                                   |
| `CLOUDINARY_API_KEY`    | Optional                                                   | Public catalogue Cloudinary API key                                      |
| `CLOUDINARY_API_SECRET` | Optional                                                   | Public catalogue Cloudinary API secret                                   |
| `MEDIA_STORAGE_PATH`    | Required in production                                     | Absolute persistent path for room/design and local media storage         |
| `SEED_ADMIN_NAME`       | Optional                                                   | Seed administrator name                                                  |
| `SEED_ADMIN_EMAIL`      | Required to run the seed script                            | Seed administrator email; no default is provided                         |
| `SEED_ADMIN_PASSWORD`   | Required to run the seed script                            | Seed administrator password; no default is provided                      |

Cloudinary is considered configured only when all three Cloudinary variables are present.

Cloudinary is used for public catalogue pattern media. New room and saved-design media use local storage.

`MEDIA_STORAGE_PATH` must be an absolute path. In production it is mandatory.

At startup, the backend creates missing media directories and performs a write/delete probe. A configured path must point to persistent storage. Source-code validation alone cannot prove that the underlying mount or volume is physically persistent.

### 5.2 Frontend Environment Variable

`frontend/.env.example` contains:


| Variable            | Purpose                                                 |
| --------------------- | --------------------------------------------------------- |
| `VITE_API_BASE_URL` | Axios API base URL; defaults to `/api` in code if unset |

Do not add secrets to the frontend environment. Browser-visible environment values must be treated as public.

### 5.3 Environment Security

- Never commit real credentials, tokens, or database connection strings.
- Keep `.env` files outside source control.
- Use strong production secrets.
- Restrict access to production environment configuration.

## 6. Backend Architecture

### 6.1 Entry Point

`backend/server.js`:

- Initializes the media directory and write/delete probe.
- Connects to MongoDB.
- Ensures default system configurations exist.
- Creates the Express application.
- Starts the HTTP server.
- Handles `SIGINT` and `SIGTERM` shutdown signals.

### 6.2 Application Setup

`backend/app.js` configures:

- Helmet.
- CORS.
- JSON and URL-encoded body parsing.
- Cookie parsing.
- CSRF cookie creation.
- `/uploads/rooms`
- `/uploads/designs`
- `/uploads/patterns`
- API routes.
- Health endpoints.
- 404 and centralized error handlers.

### 6.3 Middleware


| Middleware              | Responsibility                                                                       |
| ------------------------- | -------------------------------------------------------------------------------------- |
| `authenticate`          | Verifies the JWT cookie, loads the user, and validates the session record            |
| `requireRole`           | Restricts routes to allowed roles                                                    |
| `verifyCsrf`            | Validates Origin and the double-submit CSRF token for state-changing requests        |
| `singleImageUpload`     | Receives one multipart image file in memory                                          |
| `validateUploadedImage` | Checks signature, extension, MIME type, size, and dimensions                         |
| `authRateLimiter`       | Limits login and registration attempts                                               |
| `uploadRateLimiter`     | Limits upload operations                                                             |
| `errorHandler`          | Converts application, validation, cast, duplicate-key, and unexpected errors to JSON |

### 6.4 Routes

Route modules are mounted as follows:


| Mount           | Route File                         |
| ----------------- | ------------------------------------ |
| `/api/auth`     | `backend/routes/authRoutes.js`     |
| `/api/projects` | `backend/routes/projectRoutes.js`  |
| `/api/colors`   | `backend/routes/colorRoutes.js`    |
| `/api/patterns` | `backend/routes/patternRoutes.js`  |
| `/api/admin`    | `backend/routes/adminRoutes.js`    |
| `/api/feedback` | `backend/routes/feedbackRoutes.js` |

### 6.5 Controllers

Controllers implement authentication, projects, colours, patterns, feedback, dashboard/KPI, activity, saved-design overview, system configuration, and user-management behavior.

### 6.6 Services

- `sessionService.js`: Starts, touches, closes, and bulk-closes sessions.
- `configService.js`: Loads and caches system configuration values.
- `mediaService.js`: Initializes storage, writes local media atomically, uploads public pattern assets to Cloudinary when configured, and deletes provider/local media.

### 6.7 Models

The seven Mongoose models are:

- `User`
- `Project`
- `Color`
- `Pattern`
- `UserSession`
- `UserFeedback`
- `SystemConfig`

Complete fields and indexes are documented in `docs/DATABASE_SCHEMA.md`.

## 7. Frontend Architecture

### 7.1 Routing

The frontend provides public, user, and administrator routes.

**Public routes:**

- `/login`
- `/register`

**Normal-user routes:**

- `/dashboard`
- `/upload`
- `/wall-selection`
- `/preview`
- `/saved-designs`

**Administrator routes:**

- `/admin`
- `/admin/colours`
- `/admin/designs`
- `/admin/activity`
- `/admin/saved-designs`
- `/admin/configurations`
- `/admin/users`
- `/admin/feedback`

`ProtectedRoute` redirects unauthenticated users to `/login` and redirects role mismatches to the appropriate dashboard.

### 7.2 Authentication Context

`AuthProvider` owns current-user state.

It loads `/auth/me` and supports login, registration, logout, refresh, and protected-API 401 subscriber handling.

Protected 401 responses clear authenticated state through the API subscriber mechanism. Login, registration, CSRF, and logout requests are excluded from this protected-expiry notification.

### 7.3 API Service

`frontend/src/services/api.js` creates an Axios instance with `withCredentials: true`.

It reads the CSRF cookie and adds `X-CSRF-Token` to state-changing requests.

It also resolves local `/uploads/...` URLs when the API base is an absolute origin.

### 7.4 Canvas Processing

`frontend/src/utils/canvasEngine.js` handles:

- Conversion of pointer coordinates to normalized values.
- Display-dimension calculations.
- Region-mask creation.
- Solid-colour and patterned region overlays.
- Original-resolution image export.
- Loading private local media with credentials.

## 8. Database Design

The implementation uses seven Mongoose collections.


| Collection      | Model          | Purpose                                                                     |
| ----------------- | ---------------- | ----------------------------------------------------------------------------- |
| `users`         | `User`         | Accounts, hashed passwords, and roles                                       |
| `projects`      | `Project`      | Owner, room image, ownership declaration, wall selection, and saved designs |
| `colors`        | `Color`        | Active/inactive paint catalogue and finish/category metadata                |
| `patterns`      | `Pattern`      | Pattern catalogue, dimensions, and scaling/repeat settings                  |
| `usersessions`  | `UserSession`  | Login session identifier and lifecycle                                      |
| `userfeedback`  | `UserFeedback` | User rating and comment                                                     |
| `systemconfigs` | `SystemConfig` | Permitted system configuration values                                       |

### 8.1 Key Relationships

- `Project.userId` references `User`.
- `UserSession.userId` references `User`.
- `UserFeedback.userId` references `User`.
- `SystemConfig.updatedBy` references `User`.
- Project region and saved-design settings reference `Color` and `Pattern` IDs.

The complete schema is maintained in `docs/DATABASE_SCHEMA.md`.

## 9. Authentication and Authorization

### 9.1 Registration

Public registration:

- Assigns `role: "user"`.
- Ignores any submitted role.
- Requires a valid email.
- Uses the shared password validator.

### 9.2 Password Rules

The backend requires:

- At least 8 characters.
- At least one letter.
- At least one number.

### 9.3 JWT Cookie

Login creates a `UserSession` and signs a JWT containing:

- `sub`: User ID.
- `role`: User role.
- `sid`: Session identifier.

The JWT is stored in the HttpOnly cookie `wallpalette_token`.

Production cookie options use secure, `SameSite=None` behavior. Development cookies use `SameSite=Lax`.

### 9.4 Session Validation

Every protected request:

1. Reads the JWT cookie.
2. Verifies the JWT.
3. Loads the user.
4. Touches the matching active session owned by the user.
5. Rejects missing or expired/invalid session state.

Inactivity uses the `sessionInactivityMinutes` system configuration.

Password changes close active sessions for the target user. Logout closes the current session. The `password_change` reason is stored in the session model.

### 9.5 CSRF Protection

The backend issues a readable CSRF cookie named `wallpalette_csrf`.

The frontend echoes it in `X-CSRF-Token` for POST, PUT, PATCH, and DELETE requests.

The backend validates Origin where supplied and compares the cookie/header double-submit token.

Login and registration may proceed through the public-entry CSRF exception defined in the middleware.

### 9.6 Roles

- `user`: Project and feedback access.
- `admin`: Admin route/API access and role-protected catalogue/user operations.

Normal project operations derive the owner from `req.user`. The project controller does not trust a client-supplied user ID.

## 10. Media Storage

### 10.1 Local Storage

`MEDIA_STORAGE_PATH` selects the local media root.

If unset during development, the default is `backend/uploads`.

Initialization creates:

- `rooms/`
- `designs/`
- `patterns/`

It performs a write/delete probe at startup.

Room and design uploads use UUID filenames and write temporary files before atomic rename.

### 10.2 Private Media Routes

Room and design URLs use:

- `/uploads/rooms/:filename`
- `/uploads/designs/:filename`

These routes require authentication.

Authorization matches:

- Rooms: `Project.originalImagePublicId`
- Designs: `Project.savedDesigns.finalImagePublicId`

The project owner or an Admin receives access. Other users receive 403; unauthenticated requests receive 401.

Private responses use `Cache-Control: private, no-store`.

Pattern routes remain public.

### 10.3 Cloudinary

Cloudinary is optional for public pattern/catalogue media.

Room and generated-design uploads are intentionally routed to local storage even if Cloudinary is configured.

Existing Cloudinary room/design references should be retained as a backward-compatibility caveat unless a separate approved migration is implemented.

No migration script or automatic rewrite currently exists.

### 10.4 Current Production Configuration

The current production deployment uses local media storage.

Cloudinary is optional and is not required for the deployed application to operate.

The production media directory must remain persistent across application restarts and deployments.

## 11. API Reference

The API uses structured success responses through `sendSuccess` and centralized error responses through `sendError` or error middleware.

The following table documents the application's API route structure. For implementation-level changes, the corresponding files in `backend/routes/` and `backend/controllers/` are the source of truth.

### 11.1 Health


| Method | Path                | Authentication | Purpose                |
| -------- | --------------------- | ---------------- | ------------------------ |
| GET    | `/api/health`       | No             | Process liveness       |
| GET    | `/api/health/ready` | No             | MongoDB readiness ping |

### 11.2 Authentication


| Method | Path                 | Authentication | Purpose                                    |
| -------- | ---------------------- | ---------------- | -------------------------------------------- |
| GET    | `/api/auth/csrf`     | No             | Set/return CSRF cookie and token           |
| POST   | `/api/auth/register` | No             | Register a normal user                     |
| POST   | `/api/auth/login`    | No             | Login and create session/cookie            |
| GET    | `/api/auth/me`       | Yes            | Return current authenticated user          |
| POST   | `/api/auth/logout`   | Yes            | Close active session and clear auth cookie |

### 11.3 Projects


| Method | Path                                                  | Authentication   | Purpose                                        |
| -------- | ------------------------------------------------------- | ------------------ | ------------------------------------------------ |
| POST   | `/api/projects`                                       | Yes              | Create project with room image upload          |
| GET    | `/api/projects`                                       | Yes              | List projects owned by current user            |
| GET    | `/api/projects/:projectId`                            | Yes, owner/Admin | Retrieve project                               |
| PATCH  | `/api/projects/:projectId/selection`                  | Yes, owner/Admin | Update wall selection                          |
| PATCH  | `/api/projects/:projectId/regions/:regionId/settings` | Yes, owner/Admin | Update region paint settings                   |
| POST   | `/api/projects/:projectId/designs`                    | Yes, owner/Admin | Save a design version                          |
| GET    | `/api/projects/:projectId/designs`                    | Yes, owner/Admin | List saved designs                             |
| GET    | `/api/projects/:projectId/designs/:designId`          | Yes, owner/Admin | Retrieve one saved design                      |
| GET    | `/api/projects/limits`                                | Yes              | Retrieve upload and brush configuration limits |

### 11.4 Colours


| Method | Path                   | Authentication | Purpose                                                    |
| -------- | ------------------------ | ---------------- | ------------------------------------------------------------ |
| GET    | `/api/colors`          | Yes            | List active colours; Admin may request inactive records    |
| GET    | `/api/colors/:colorId` | Yes            | Retrieve a colour                                          |
| POST   | `/api/colors`          | Admin          | Create colour                                              |
| PUT    | `/api/colors/:colorId` | Admin          | Update colour                                              |
| DELETE | `/api/colors/:colorId` | Admin          | Deactivate referenced colour or delete unreferenced colour |

### 11.5 Patterns


| Method | Path                       | Authentication | Purpose                                                      |
| -------- | ---------------------------- | ---------------- | -------------------------------------------------------------- |
| GET    | `/api/patterns`            | Yes            | List active patterns; Admin may request inactive records     |
| GET    | `/api/patterns/:patternId` | Yes            | Retrieve pattern                                             |
| POST   | `/api/patterns`            | Admin          | Create pattern with image upload                             |
| PUT    | `/api/patterns/:patternId` | Admin          | Update pattern and optional image                            |
| DELETE | `/api/patterns/:patternId` | Admin          | Deactivate referenced pattern or delete unreferenced pattern |

### 11.6 Feedback


| Method | Path            | Authentication | Purpose                            |
| -------- | ----------------- | ---------------- | ------------------------------------ |
| POST   | `/api/feedback` | Yes            | Submit rating and optional comment |

### 11.7 Admin


| Method | Path                                  | Authentication | Purpose                                     |
| -------- | --------------------------------------- | ---------------- | --------------------------------------------- |
| GET    | `/api/admin/dashboard`                | Admin          | Retrieve dashboard KPIs                     |
| GET    | `/api/admin/activity`                 | Admin          | Retrieve recorded activity                  |
| GET    | `/api/admin/saved-designs`            | Admin          | Retrieve saved-design overview              |
| GET    | `/api/admin/configurations`           | Admin          | List system configurations                  |
| PATCH  | `/api/admin/configurations/:configId` | Admin          | Update a permitted configuration            |
| GET    | `/api/admin/users`                    | Admin          | Search/filter/paginate users                |
| POST   | `/api/admin/users`                    | Admin          | Create user                                 |
| GET    | `/api/admin/users/:userId`            | Admin          | Retrieve user details and associated counts |
| PUT    | `/api/admin/users/:userId`            | Admin          | Update user fields                          |
| DELETE | `/api/admin/users/:userId`            | Admin          | Delete only a safe unreferenced user        |
| GET    | `/api/admin/feedback/summary`         | Admin          | Retrieve feedback aggregate summary         |
| GET    | `/api/admin/feedback`                 | Admin          | Retrieve filtered/paginated feedback        |

### 11.8 Private Media


| Method | Path                          | Authentication | Purpose                        |
| -------- | ------------------------------- | ---------------- | -------------------------------- |
| GET    | `/uploads/rooms/:filename`    | Yes            | Owner/Admin room image         |
| GET    | `/uploads/designs/:filename`  | Yes            | Owner/Admin saved-design image |
| GET    | `/uploads/patterns/:filename` | No             | Public catalogue pattern image |

## 12. Testing and Build

### 12.1 Root Commands

Run backend tests:

```bash
npm run test:backend
```

Run frontend tests:

```bash
npm run test:frontend
```

Create the frontend production build:

```bash
npm run build:frontend
```

### 12.2 Latest Recorded Verification Results

The latest recorded verification results are:


| Verification                                   | Result       |
| ------------------------------------------------ | -------------- |
| Backend tests                                  | 51/51 passed |
| Frontend tests                                 | 8/8 passed   |
| Frontend production build                      | Successful   |
| Git whitespace validation (`git diff --check`) | Clean        |

These results reflect the latest recorded test run. Refer to `docs/TESTING_VERIFICATION_REPORT.md` for verification scope and deployment checks.

### 12.3 Backend Test Coverage

The backend test directory includes:

- API/health and CSRF tests.
- Authentication middleware tests.
- Session service tests.
- Validator tests.
- Media storage tests.
- Project controller media cleanup tests.
- MongoDB/Supertest integration tests.

The integration suite currently uses the local test database URI:

```text
mongodb://127.0.0.1:27017/wallpalette_test
```

### 12.4 Frontend Test Coverage

The frontend tests cover canvas helpers and protected-API 401 authentication-expiry behavior.

### 12.5 Diff Validation

Run:

```bash
git diff --check
```

This checks for whitespace errors in the current Git diff.

## 13. Error Handling and Logging

The API returns structured success and error JSON through `utils/apiResponse.js`.

`errorHandler.js` handles:

- `AppError`.
- Mongoose validation errors.
- Invalid casts/ObjectIds.
- Duplicate-key errors.
- Unexpected server errors.

In development, unexpected errors are logged to the console.

Production returns a generic internal-error message instead of exposing error details.

The backend also uses explicit startup/shutdown logging for server and MongoDB state.

No centralized external log service or structured logging framework is implemented in the repository.

## 14. Security Considerations

The application uses the following security measures:

- Password hashes are stored in MongoDB and excluded from normal queries.
- JWT authentication uses an HttpOnly cookie.
- Protected routes validate JWT ownership and active session records.
- State-changing API routes use CSRF validation.
- Admin APIs require `admin` role middleware.
- Project operations derive ownership from the authenticated user.
- Private local room/design routes authorize by project owner or Admin.
- Private media responses do not permit public caching.
- Upload middleware validates extensions, MIME types, signatures, dimensions, and configured size limits.
- Referenced colours and patterns are deactivated rather than deleting data history.
- User deletion is reference-protected.
- The current authenticated Admin cannot be deleted or demoted through the implemented safeguards.
- Environment credentials must remain outside source control.

### Database Transaction Considerations

Transaction-dependent operations require a MongoDB deployment topology that supports transactions, such as a replica set.

Standalone MongoDB does not provide the transaction guarantees required for atomic deletion or fully atomic password/session invalidation.

Use MongoDB Atlas or another transaction-capable deployment for these guarantees.

## 15. Known Limitations and Operational Notes

- No new Cloudinary room/design migration is currently implemented.
- The currently deployed production media provider is local storage.
- Cloudinary is optional for public catalogue pattern media.
- An Atlas inventory previously verified no Cloudinary public IDs or URLs in the currently existing project media fields. Future imported or historical references remain a backward-compatibility caveat.
- Standalone MongoDB deletion is blocked unless the deployment advertises transaction support.
- Standalone password updates persist before session invalidation and are not fully atomic.
- Transaction-capable MongoDB Atlas deployments use the transaction-based password/session and deletion paths.
- Local EC2 media storage is not replicated by the application.
- `MEDIA_STORAGE_PATH` persistence and restart behavior require host-level verification.
- Atlas backup and recovery procedures require separate verification.
- Nginx and systemd configuration are maintained on the deployment server and are not stored in this repository.
- No live performance benchmark or complete browser viewport matrix is stored as executable evidence.
- Existing code and documentation should be reviewed again after infrastructure changes.

## 16. Developer Maintenance Guidelines

- Preserve the existing API response and route structures.
- Keep room/design media private and owner/Admin-gated.
- Preserve the local upload fallback and Cloudinary pattern behavior.
- Do not treat a Cloudinary room/design URL as backend-authorized merely because it exists in the project API response.
- Update Mongoose models and `docs/DATABASE_SCHEMA.md` together.
- Keep authentication and session changes in the existing middleware/service pattern.
- Preserve logout and inactivity session end reasons.
- Do not add cascade deletion for projects, sessions, feedback, or configuration history.
- Use transactions only when database topology support is confirmed.
- Add focused Vitest/Supertest coverage for behavior changes.
- Run the complete backend and frontend test suites plus the production build before final submission.
- Review production environment variables and persistent media mounts outside source control.
- Do not deploy or migrate production data unless explicitly approved.

## 17. Developer Takeover Checklist

Use this checklist when setting up the project in a new development environment.

- [ ]  Copy `backend/.env.example` into the local backend environment file and configure local values.
- [ ]  Copy `frontend/.env.example` into a local frontend environment file if needed.
- [ ]  Start MongoDB or configure a test/development connection.
- [ ]  Install dependencies using `npm run install:all`.
- [ ]  Start backend and frontend in separate terminals.
- [ ]  Verify `/api/health/ready` and the frontend login flow.
- [ ]  Verify media directory permissions and persistence.
- [ ]  Run `npm run test:backend`.
- [ ]  Run `npm run test:frontend`.
- [ ]  Run `npm run build:frontend`.
- [ ]  Run `git diff --check`.
- [ ]  Review production database topology before relying on transaction-based deletion or password invalidation.
- [ ]  Verify deployment environment variables before production deployment.
- [ ]  Confirm that production media storage is persistent and accessible.

---

**WallPalette**
*Visualize Your Space. Choose Your Shade.*
