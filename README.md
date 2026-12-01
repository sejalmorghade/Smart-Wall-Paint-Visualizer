# WallPalette – Smart Wall Paint Visualizer

**Tagline:** _Visualize Your Space. Choose Your Shade._

**Project Type:** Web-Based Room Paint Visualization Application
**Technology Stack:** MERN (MongoDB, Express.js, React.js, Node.js)
**Frontend:** React.js + Vite
**Backend:** Node.js + Express.js
**Database:** MongoDB Atlas
**Deployment:** AWS EC2, Nginx, DuckDNS (HTTPS URL owner-reported; live TLS behavior not independently verified)

---

## 1. Project Title

**WallPalette – Smart Wall Paint Visualizer**

WallPalette is a web-based application that allows users to visualize different paint colours and basic patterns on selected wall regions of their room photographs.

## 2. Project Overview

WallPalette helps users preview how different paint colours and patterns may look on their room walls before making actual painting decisions.

Users can register, log in, upload room images, manually select wall regions using Brush or Polygon tools, apply paint colours or patterns, adjust opacity, compare before-and-after results, and save or download their designs.

The application also provides an Admin Portal for managing paint colours, patterns, user accounts, user feedback, user activity, saved designs overview, and system configurations.

## 3. Problem Statement

Choosing suitable paint colours for a room can be difficult without seeing how those colours may look in the actual space.

Traditional paint selection often involves imagining the final appearance or relying on small physical colour samples. This can make it difficult to compare different combinations and visualize the outcome.

WallPalette addresses this problem by providing a digital visualization platform where users can experiment with paint colours and basic patterns on uploaded room photographs.

## 4. Objectives

- Provide a simple platform for visualizing room paint combinations.
- Allow users to upload room photographs.
- Enable manual wall selection using Brush and Polygon tools.
- Support multiple wall regions and editable selections.
- Allow users to apply paint colours and basic patterns.
- Provide opacity adjustment and supported paint finishes.
- Enable before-and-after comparison.
- Allow users to save and download their designs.
- Provide administrative tools for managing application data and configurations.

## 5. Key Features

### User Features

- User registration, login, and logout.
- Secure authentication with role-based access.
- Room image upload (JPG and PNG).
- Manual wall selection using Brush and Polygon tools.
- Multiple wall-region selection and editing.
- Paint colour and basic pattern application.
- Adjustable paint opacity.
- Supported paint finishes.
- Before-and-after design preview.
- Multiple design trials.
- Save and view saved designs.
- Download final design images.
- Submit user feedback.

### Admin Features

- Admin dashboard with key application statistics.
- Paint colour management (Create, Read, Update, Delete).
- Pattern management for the administrator-managed catalogue.
- User activity monitoring.
- Read-only saved designs overview.
- User management with search, role filtering, and account details.
- User feedback list, rating filter, and aggregate summary.
- System configuration management.

Users must confirm they own or have permission to use an uploaded room image. This records the user's declaration; the application does not independently verify image ownership.

### Admin Workflows

Open **User Management** from the Admin sidebar to search by user name/email, filter by role, inspect account/project/design/session/feedback counts, create or edit an account, or request deletion. Deletion requires confirmation and is refused when the account has projects, sessions, feedback, or system-configuration history so related records and media are preserved.

Open **User Feedback** to review ratings, comments, submission times, and the submitting user's name/email. Use the rating filter to narrow the list; the page also displays the total feedback count and average rating. The feedback screen does not expose a project reference because feedback records do not currently contain one.

## 6. Technology Stack

| Category          | Technologies                                 |
| ----------------- | -------------------------------------------- |
| Frontend          | React.js, Vite, JavaScript                   |
| UI                | HTML5, CSS3, Lucide React                    |
| Canvas Processing | HTML5 Canvas API                             |
| Backend           | Node.js, Express.js                          |
| Database          | MongoDB, MongoDB Atlas                       |
| ODM               | Mongoose                                     |
| Authentication    | JWT, bcryptjs, HttpOnly Cookies              |
| Security          | Helmet, CORS, CSRF Protection, Rate Limiting |
| Image Storage     | Local room/design storage; optional Cloudinary for public patterns |
| API Testing       | Supertest, Vitest                            |
| Frontend Testing  | Vitest                                       |
| Version Control   | Git, GitHub                                  |
| Hosting           | AWS EC2                                      |
| Web Server        | Nginx                                        |
| Domain            | DuckDNS                                      |
| SSL Certificate   | Pending live server verification             |

## 7. Application Screenshots

The following screenshots show the deployed WallPalette application.

### Authentication

**Login Page**

![Login Page](screenshots/deployment/01_Login_Page.png)

**Registration Page**

![Registration Page](screenshots/deployment/02_Registration_Page.png)

### User Interface

**User Dashboard – Overview**

![User Dashboard Overview](screenshots/deployment/03_User_Dashboard_Overview.png)

**User Dashboard – Second View**

![User Dashboard Second View](screenshots/deployment/04_User_Dashboard_Second_View.png)

**Room Image Upload**

![Room Image Upload](screenshots/deployment/05_Room_Image_Upload.png)

**Wall Selection**

![Wall Selection](screenshots/deployment/06_Wall_Selection.png)

**Colour and Pattern Selection**

![Colour Pattern Selection](screenshots/deployment/07_Colour_Pattern_Selection.png)

**Before and After Preview**

![Before After Preview](screenshots/deployment/08_Before_After_Preview.png)

**Saved Designs**

![Saved Designs](screenshots/deployment/09_Saved_Designs.png)

### Admin Interface

**Admin Dashboard**

![Admin Dashboard](screenshots/deployment/10_Admin_Dashboard.png)

**Admin Colour Management**

![Admin Colour Management](screenshots/deployment/11_Admin_Colour_Management.png)

**Admin System Configuration**

![Admin System Configuration](screenshots/deployment/12_Admin_System_Configuration.png)

## 8. Project Structure

```text
Smart-Wall-Paint-Visualizer/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── validators/
│   ├── tests/
│   ├── app.js
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── public/
│   │   │   └── user/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tests/
│   └── vite.config.js
│
├── screenshots/
│   └── deployment/
│
├── docs/
├── package.json
├── README.md
└── .gitignore
```

## 9. Installation Instructions

### Prerequisites

Install the following software before setting up the project:

- Node.js and npm
- MongoDB local installation or MongoDB Atlas account
- Git
- Code editor (Visual Studio Code recommended)

### Step 1: Clone the Repository

```bash
git clone https://github.com/sejalmorghade/Smart-Wall-Paint-Visualizer.git
cd Smart-Wall-Paint-Visualizer
```

### Step 2: Install Dependencies

```bash
npm run install:all
```

### Step 3: Configure Environment Variables

Create the backend and frontend environment files using their respective example files.

### Step 4: Configure MongoDB

Configure a valid MongoDB connection string in the backend environment file.

### Step 5: Seed Initial Data

```bash
npm --prefix backend run seed
```

This command provisions the initial Admin account and required starter configuration and catalogue data using the configured environment variables.

## 10. Environment Variables

Environment variables are used to configure the backend and frontend without exposing sensitive information in source code.

### Backend Environment Variables

File: `backend/.env`

| Variable              | Description                            |
| --------------------- | -------------------------------------- |
| NODE_ENV              | Application environment                |
| PORT                  | Backend server port                    |
| MONGODB_URI           | MongoDB connection string              |
| JWT_SECRET            | Secret key used for JWT authentication |
| JWT_EXPIRES_IN        | JWT expiration duration                |
| FRONTEND_URL          | Frontend application URL               |
| CLOUDINARY_CLOUD_NAME | Cloudinary cloud name                  |
| CLOUDINARY_API_KEY    | Cloudinary API key                     |
| CLOUDINARY_API_SECRET | Cloudinary API secret                  |
| MEDIA_STORAGE_PATH    | Required absolute persistent local media path in production; also stores private room/design images |
| SEED_ADMIN_NAME       | Initial Admin name                     |
| SEED_ADMIN_EMAIL      | Required to run the seed script; no default |
| SEED_ADMIN_PASSWORD   | Required to run the seed script; no default |

### Frontend Environment Variables

File: `frontend/.env`

| Variable          | Description          |
| ----------------- | -------------------- |
| VITE_API_BASE_URL | Backend API base URL |

### Environment Setup

Copy the example files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Update the values according to your local environment.

**Important:** Never commit actual `.env` files, passwords, API keys, database credentials, JWT secrets, or other sensitive information to GitHub.

## 11. How to Run the Project

### Start the Backend

```bash
npm run dev:backend
```

Backend development URL:

`http://localhost:5000`

### Start the Frontend

Open another terminal and run:

```bash
npm run dev:frontend
```

Frontend development URL:

`http://localhost:5173`

### Seed Initial Data

```bash
npm --prefix backend run seed
```

### Production Frontend Build

```bash
npm run build:frontend
```

The production build is generated in the frontend distribution directory.

## 12. API Documentation Reference

Base URL (local development):

`http://localhost:5000/api`

### Authentication APIs

| Method | Endpoint         | Description           |
| ------ | ---------------- | --------------------- |
| GET    | `/auth/csrf`     | Retrieve CSRF token   |
| POST   | `/auth/register` | Register a new user   |
| POST   | `/auth/login`    | Authenticate user     |
| GET    | `/auth/me`       | Retrieve current user |
| POST   | `/auth/logout`   | Log out user          |

### Project APIs

| Method | Endpoint                                          | Description                          |
| ------ | ------------------------------------------------- | ------------------------------------ |
| GET    | `/projects/limits`                                | Retrieve upload and selection limits |
| POST   | `/projects`                                       | Create project and upload room image |
| GET    | `/projects`                                       | Retrieve user's projects             |
| GET    | `/projects/:projectId`                            | Retrieve project details             |
| PATCH  | `/projects/:projectId/selection`                  | Update wall selection                |
| PATCH  | `/projects/:projectId/regions/:regionId/settings` | Update region paint settings         |
| POST   | `/projects/:projectId/designs`                    | Save a design version                |
| GET    | `/projects/:projectId/designs`                    | Retrieve saved designs               |
| GET    | `/projects/:projectId/designs/:designId`          | Retrieve a saved design              |

### Colour APIs

| Method | Endpoint           | Description                           |
| ------ | ------------------ | ------------------------------------- |
| GET    | `/colors`          | Retrieve colours                      |
| GET    | `/colors/:colorId` | Retrieve a specific colour            |
| POST   | `/colors`          | Create a colour (Admin)               |
| PUT    | `/colors/:colorId` | Update a colour (Admin)               |
| DELETE | `/colors/:colorId` | Remove or deactivate a colour (Admin) |

### Pattern APIs

| Method | Endpoint               | Description                            |
| ------ | ---------------------- | -------------------------------------- |
| GET    | `/patterns`            | Retrieve patterns                      |
| GET    | `/patterns/:patternId` | Retrieve a specific pattern            |
| POST   | `/patterns`            | Create a pattern (Admin)               |
| PUT    | `/patterns/:patternId` | Update a pattern (Admin)               |
| DELETE | `/patterns/:patternId` | Remove or deactivate a pattern (Admin) |

### Admin APIs

| Method | Endpoint                          | Description                     |
| ------ | --------------------------------- | ------------------------------- |
| GET    | `/admin/dashboard`                | Retrieve dashboard statistics   |
| GET    | `/admin/users`                    | List/search/filter users         |
| GET    | `/admin/users/:userId`            | Retrieve user details            |
| POST   | `/admin/users`                    | Create a user                     |
| PUT    | `/admin/users/:userId`            | Update user details               |
| DELETE | `/admin/users/:userId`            | Delete an unreferenced user       |
| GET    | `/admin/feedback`                 | List feedback (paginated/filterable) |
| GET    | `/admin/feedback/summary`         | Retrieve feedback count and average |
| GET    | `/admin/activity`                 | Retrieve user activity          |
| GET    | `/admin/saved-designs`            | Retrieve saved designs overview |
| GET    | `/admin/configurations`           | Retrieve system configurations  |
| PATCH  | `/admin/configurations/:configId` | Update a system configuration   |

### Feedback APIs

| Method | Endpoint    | Description          |
| ------ | ----------- | -------------------- |
| POST   | `/feedback` | Submit user feedback |

### Health Check

| Method | Endpoint  | Description            |
| ------ | --------- | ---------------------- |
| GET    | `/health` | Check API process liveness |
| GET    | `/health/ready` | Check API and MongoDB readiness |

**API Notes:**

- Protected endpoints require authentication.
- Admin-specific endpoints require Admin role authorization.
- User deletion is rejected while any associated project, session, feedback, or system-configuration updater reference exists; deleting the authenticated admin is always rejected.
- Local room and saved-design media require an authenticated owner or Admin. Local pattern media is served as shared catalogue content.
- State-changing API requests are protected by CSRF verification.
- Authentication uses secure cookie-based JWT sessions.
- API request and response formats are handled by the backend application.

## 13. Database Overview

WallPalette uses MongoDB with Mongoose for database management.

The application contains seven primary data models. Field-level schemas, defaults, validation, indexes, and relationships are documented in [docs/DATABASE_SCHEMA.md](./docs/DATABASE_SCHEMA.md).

| Model        | Purpose                                                                           |
| ------------ | --------------------------------------------------------------------------------- |
| User         | Stores user and Admin account information                                         |
| Project      | Stores uploaded room projects, wall selections, and saved design versions         |
| Color        | Stores paint colour information, HEX/RGB values, brands, finishes, and categories |
| Pattern      | Stores pattern details and image information                                      |
| SystemConfig | Stores configurable application settings                                          |
| UserSession  | Records user session and activity information                                     |
| UserFeedback | Stores user-submitted ratings and comments                                        |

### Database Relationships

- Each project is associated with its owner through a User reference.
- Saved designs are maintained within their respective Project documents.
- System configuration updates can reference the Admin who performed the update.
- User sessions and feedback records are associated with their respective users.

## 14. Testing Instructions

The project uses Vitest for automated testing and Supertest for backend API testing.

### Backend Tests

```bash
npm run test:backend
```

### Frontend Tests

```bash
npm run test:frontend
```

### Frontend Production Build Verification

```bash
npm run build:frontend
```

These commands run the configured test suites and production build process.

Additional manual testing should cover:

- User registration and login.
- Authentication and role-based access.
- Room image upload.
- Brush and Polygon wall selection.
- Colour and pattern application.
- Before-and-after preview.
- Saving and downloading designs.
- Admin colour and pattern management.
- Admin user management and feedback review.
- System configuration updates.
- The ownership/permission declaration on room image uploads.
- Feedback submission.

## 15. Deployment Information

WallPalette's previously reported deployment uses AWS EC2 with Nginx and MongoDB Atlas. The repository does not include server-specific Nginx, systemd, DNS, SSL, or backup configuration, so the live infrastructure state must be verified separately.

### Deployment Architecture

| Component        | Deployment Status |
| ---------------- | ----------------- |
| Hosting Server   | AWS EC2 — owner-reported |
| Operating System | Amazon Linux 2023 — owner-reported |
| Web Server       | Nginx — owner-reported; configuration not in this repository |
| Frontend Hosting | Nginx static file serving — owner-reported |
| Backend Hosting  | Node.js — owner-reported systemd service `wallpalette`; unit file not in this repository |
| Database         | MongoDB Atlas — owner-reported |
| Domain           | DuckDNS — owner-reported |
| HTTPS/SSL        | HTTPS URL owner-reported; live certificate and redirect behavior not independently verified |

### Live Application

**Website:** [https://wallpalette.duckdns.org](https://wallpalette.duckdns.org) (HTTPS URL; live TLS behavior not independently verified in this repository)

### Deployment Overview

1. The project is reported to be hosted on an AWS EC2 instance.
2. The production Vite frontend is built with `npm run build:frontend`.
3. The reported production setup serves the frontend through Nginx and forwards `/api/` requests to the Node.js backend.
4. The backend connects to MongoDB Atlas using `MONGODB_URI`.
5. The DuckDNS domain mapping and updater configuration require live server verification.
6. HTTPS termination and HTTP-to-HTTPS redirects are managed at the server and should be verified against the active host configuration.

### Production Configuration

The production environment requires appropriate values for:

- MongoDB Atlas connection.
- Backend authentication secrets.
- Frontend and backend URLs.
- Cloudinary credentials, optionally for public catalogue pattern assets.
- An absolute, persistent `MEDIA_STORAGE_PATH` when using local media storage in production.
- Nginx reverse proxy and static file configuration.
- HTTPS termination and redirects are managed at the server; verify the active configuration directly on the host.

### Backup and Recovery

MongoDB Atlas backup and recovery settings should be configured and tested in the Atlas account; they cannot be verified from this repository. Before recovery, preserve the current environment files and media directory. Restore the database from the selected Atlas backup, restore any required media backup to the configured path or provider, verify environment values, start the backend, then check `/api/health` and `/api/health/ready` before making the application available.

The backend connects to MongoDB before listening; Mongoose manages reconnect attempts after transient connection loss. The systemd unit and Nginx configuration are not stored in this repository, so their restart policy, proxy health checks, and recovery behavior must be verified on the host. A deployment operator should verify that systemd restarts on failure and that Nginx can reach the backend readiness endpoint.

The readiness endpoint returns HTTP 503 when MongoDB is disconnected or cannot respond to a ping. The existing `/api/health` endpoint is a process liveness check and does not prove that the database is ready.

### Deployment Limitations

- The application depends on one EC2 instance being available; this is not enterprise-grade high availability.
- When using local production media, `MEDIA_STORAGE_PATH` must point to an absolute directory on persistent storage. Local disk on one EC2 instance is not replicated and does not provide high availability. This repository does not verify the live EC2 mount or Atlas backup configuration.
- The DuckDNS subdomain is a free subdomain, not a custom registered domain.
- The application uses the EC2 public IP for domain mapping.
- Local media storage defaults to `backend/uploads` in development. Production startup requires an explicitly configured absolute `MEDIA_STORAGE_PATH`; the backend creates missing subdirectories and probes write/delete access before listening. The configured directory must be on persistent storage.
- Room and saved-design media are always stored locally, including when Cloudinary is configured. Cloudinary is used only for public catalogue pattern assets. Existing Cloudinary room/design URLs remain accessible for backward compatibility and are not automatically migrated or deleted.

### Project Documentation

- [Software Requirements Specification](docs/SRS_Final.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [Testing & Verification Report](docs/TESTING_VERIFICATION_REPORT.md)
- [User Guide](docs/USER_GUIDE.md)
- [Developer Documentation](docs/DEVELOPER_DOCUMENTATION.md)
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md)

## 16. Important Limitations

- Wall selection is manual and uses Brush or Polygon tools.
- Automatic AI-based wall detection is not included.
- Paint rendering is an approximate digital representation.
- Actual paint appearance may differ due to lighting, wall texture, and display calibration.
- Image processing performance depends on image dimensions and device capabilities.
- Available paint finishes and design options are limited to the implemented Phase 1 functionality.
- Advanced 3D, AR/VR, and real-world lighting simulation are not included.
- Direct paint purchasing and payment functionality are not included.

## 17. Future Enhancements

The following improvements are outside the current Phase 1 scope and may be considered for future versions:

- AI-based automatic wall detection.
- Advanced wall textures and 3D previews.
- Day and night lighting simulation.
- Integration with paint brands and retailers.
- Additional visualization capabilities.

These enhancements are not part of the currently delivered Phase 1 implementation.

## 18. Author and Project Information

**Project Name:** WallPalette – Smart Wall Paint Visualizer

**Project Category:** Full-Stack Web Development

**Technology:** MERN Stack

**Project Type:** Internship Project

**Internship Organization:** Unified Mentor

**Project Author:** Sejal Morghade

**Repository:** https://github.com/sejalmorghade/Smart-Wall-Paint-Visualizer

**Live Application:** [https://wallpalette.duckdns.org](https://wallpalette.duckdns.org) (HTTPS URL; live TLS behavior not independently verified in this repository)

---

_WallPalette – Visualize Your Space. Choose Your Shade._
