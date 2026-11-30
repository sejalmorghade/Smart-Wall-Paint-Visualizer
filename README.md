# WallPalette – Smart Wall Paint Visualizer

**Tagline:** _Visualize Your Space. Choose Your Shade._

**Project Type:** Web-Based Room Paint Visualization Application
**Technology Stack:** MERN (MongoDB, Express.js, React.js, Node.js)
**Frontend:** React.js + Vite
**Backend:** Node.js + Express.js
**Database:** MongoDB Atlas
**Deployment:** AWS EC2, Nginx, DuckDNS, Let's Encrypt HTTPS

---

## 1. Project Title

**WallPalette – Smart Wall Paint Visualizer**

WallPalette is a web-based application that allows users to visualize different paint colours and basic patterns on selected wall regions of their room photographs.

## 2. Project Overview

WallPalette helps users preview how different paint colours and patterns may look on their room walls before making actual painting decisions.

Users can register, log in, upload room images, manually select wall regions using Brush or Polygon tools, apply paint colours or patterns, adjust opacity, compare before-and-after results, and save or download their designs.

The application also provides an Admin Portal for managing paint colours, patterns, user activity, saved designs overview, and system configurations.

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
- Pattern and design management.
- User activity monitoring.
- Read-only saved designs overview.
- System configuration management.

**Note:** User feedback is stored in the database but is not displayed as a feedback management section in the Admin Dashboard.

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
| Image Storage     | Cloudinary, Local Development Fallback       |
| API Testing       | Supertest, Vitest                            |
| Frontend Testing  | Vitest                                       |
| Version Control   | Git, GitHub                                  |
| Hosting           | AWS EC2                                      |
| Web Server        | Nginx                                        |
| Domain            | DuckDNS                                      |
| SSL Certificate   | Let's Encrypt, Certbot                       |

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
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd Smart-Wall-Paint-Visualizer
```

Replace the repository URL with the actual GitHub repository URL.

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
| SEED_ADMIN_NAME       | Initial Admin name                     |
| SEED_ADMIN_EMAIL      | Initial Admin email                    |
| SEED_ADMIN_PASSWORD   | Initial Admin password                 |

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
| GET    | `/health` | Check API availability |

**API Notes:**

- Protected endpoints require authentication.
- Admin-specific endpoints require Admin role authorization.
- State-changing API requests are protected by CSRF verification.
- Authentication uses secure cookie-based JWT sessions.
- API request and response formats are handled by the backend application.

## 13. Database Overview

WallPalette uses MongoDB with Mongoose for database management.

The application contains seven primary data models:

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
- System configuration updates.
- Feedback submission.

## 15. Deployment Information

WallPalette is deployed using AWS EC2 with Nginx as the web server and MongoDB Atlas as the database.

### Deployment Architecture

| Component        | Deployment Technology         |
| ---------------- | ----------------------------- |
| Hosting Server   | AWS EC2                       |
| Operating System | Amazon Linux 2023             |
| Web Server       | Nginx                         |
| Frontend Hosting | Nginx static file serving     |
| Backend Hosting  | Node.js with systemd service  |
| Database         | MongoDB Atlas                 |
| Domain           | DuckDNS                       |
| HTTPS            | Let's Encrypt SSL certificate |
| SSL Management   | Certbot                       |

### Live Application

**Website:** https://wallpalette.duckdns.org

### Deployment Overview

1. The application is hosted on an AWS EC2 instance.
2. The production frontend build is served through Nginx.
3. Nginx forwards `/api/` requests to the backend application.
4. The backend connects to MongoDB Atlas using the configured database connection string.
5. DuckDNS maps the domain to the EC2 public IP address.
6. HTTPS is enabled using a Let's Encrypt SSL certificate.
7. Certbot automatic renewal is configured and verified using a dry-run test.
8. A scheduled DuckDNS updater keeps the domain IP mapping updated.

### Production Configuration

The production environment requires appropriate values for:

- MongoDB Atlas connection.
- Backend authentication secrets.
- Frontend and backend URLs.
- Cloudinary credentials, when using Cloudinary storage.
- Nginx reverse proxy and static file configuration.
- SSL certificate and HTTPS settings.

### Backup and Recovery

MongoDB Atlas backup and recovery settings should be maintained according to the database provider's backup configuration and the project's operational requirements.

Application recovery requires restoring the appropriate database data, environment configuration, media assets, and application deployment.

### Deployment Limitations

- The application depends on the EC2 instance being available.
- The DuckDNS subdomain is a free subdomain, not a custom registered domain.
- The application uses the EC2 public IP for domain mapping.
- Local media fallback is intended for development; production media storage should use the configured persistent media provider.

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

**Live Application:** https://wallpalette.duckdns.org

---

_WallPalette – Visualize Your Space. Choose Your Shade._
