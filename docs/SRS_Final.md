# Software Requirements Specification

# WallPalette — Smart Wall Paint Visualizer

**Tagline:** Visualize Your Space. Choose Your Shade.  
**Document status:** Final Phase 1 requirements and implementation baseline  
**Approved architecture:** MERN (MongoDB, Express.js, React.js with Vite, Node.js)

---

## 1. Introduction and purpose

### 1.1 Purpose

This Software Requirements Specification (SRS) defines the approved Phase 1 behavior of WallPalette, a web-based room paint and design visualizer. It describes the implemented product from the original approved requirements and the actual application structure.

The SRS is intended for developers, reviewers, testers, administrators, and deployment operators. It does not describe future enhancements or features outside the approved Phase 1 scope.

### 1.2 Document basis

This document was prepared from:

- `docs/SRS_Original_Reference.md`
- The project README
- Existing React routes and pages
- Express routes
- Mongoose models
- Backend controllers and middleware

### 1.3 Requirement status notation

- **Implemented:** Verified by source code and/or existing application workflows.
- **Assumption:** A documented Phase 1 business or operational assumption, not a separately verified implementation claim.
- **Requires verification:** The code indicates a feature or configuration, but browser, live-host, or infrastructure verification is outside the available repository evidence.

---

## 2. Project scope and objectives

### 2.1 Scope

WallPalette is a web application that allows users to upload room photographs and manually preview paint colours and basic patterns on selected wall areas.

The approved Phase 1 scope includes:

- User registration, login, logout, and role-based access
- Protected room projects and private media access
- JPG and PNG room image uploads
- Manual wall-area selection
- Solid paint colours, basic patterns, finishes, and opacity
- Multiple wall regions and dual-tone previews
- Before/after, side-by-side, and trial previews
- Saving, reviewing, and downloading painted design images
- Feedback submission
- Administrator management of colours, patterns, users, feedback, activity, saved designs, and system configurations
- Admin KPIs for uploads, saved designs, session duration, and satisfaction feedback

### 2.2 Objectives

- Help users evaluate paint choices on their own room photographs.
- Provide an intuitive manual alternative to unimplemented automatic wall detection.
- Support multiple regions and editable visualization trials.
- Preserve project, saved-design, authentication, and session data.
- Provide role-specific user and admin workflows.
- Support secure, owner-scoped access to private room and design media.

### 2.3 Project boundaries

WallPalette is a web-only application. The product does not include native mobile applications, AI wall detection, AR/VR, 3D visualization, lighting simulation, brightness controls, paint purchasing, payment processing, or retailer integration.

---

## 3. Intended users and user roles

### 3.1 Normal user

Normal users can:

- Register and log in
- Upload and view their own room projects
- Select wall regions
- Apply colours and patterns
- Preview, save, and download designs
- View their saved designs
- Submit feedback
- Log out

**Status:** Implemented.

### 3.2 Administrator

Administrators can:

- Access the Admin Portal
- View dashboard KPIs
- Manage paint colours
- Manage patterns/design assets
- View user activity
- View the saved-design overview
- Search and filter users
- Create, view, edit, and delete eligible users according to the approved policy
- View feedback and aggregate feedback ratings
- Review and update supported system configurations
- Log out

**Status:** Implemented.

### 3.3 Registration and role assignment

Public registration assigns the normal `user` role regardless of a submitted role value.

**Status:** Implemented.

---

## 4. Functional requirements

### FR-01: User registration

The system shall provide a registration form accepting name, email, password, and password confirmation. It shall validate the inputs and prevent duplicate email registration.

**Status:** Implemented.

### FR-02: User login

The system shall authenticate a registered user by email and password, create a session, issue an HttpOnly JWT cookie, and return the authenticated user.

**Status:** Implemented.

### FR-03: Current-user and logout workflows

The system shall allow an authenticated user to retrieve the current user and log out. Logout shall close the active session and clear the authentication cookie.

**Status:** Implemented.

### FR-04: Role-based access

The system shall restrict normal-user routes and admin routes according to the authenticated user's role.

**Status:** Implemented.

### FR-05: JPG/PNG room image upload

The system shall allow an authenticated user to upload a JPG or PNG room photograph and create a project.

**Status:** Implemented.

### FR-06: Uploaded-image ownership declaration

Before creating a project, the system shall require the user to confirm that the uploaded image is owned or authorized for use. The application shall store the declaration and its timestamp; it shall not independently verify legal ownership.

**Status:** Implemented as a user declaration.

### FR-07: Manual Brush wall selection

The system shall allow the user to draw wall regions using the manual Brush tool.

**Status:** Implemented.

### FR-08: Manual Polygon wall selection

The system shall allow the user to define wall regions using the manual Polygon tool.

**Status:** Implemented.

### FR-09: Editable multiple wall regions

The system shall allow a project to contain multiple wall regions and allow region selections to be saved and edited.

**Status:** Implemented.

### FR-10: Solid paint colours

The system shall allow a selected wall region to use an active paint colour from the administrator-managed colour catalogue.

**Status:** Implemented.

### FR-11: Basic patterns

The system shall allow a selected wall region to use an active basic pattern from the administrator-managed pattern catalogue.

**Status:** Implemented.

### FR-12: Supported finishes

The system shall support the finish values defined by the approved application model and apply finishes available for the selected colour.

**Status:** Implemented. The detailed finish list is an application constant rather than a separately configurable Phase 1 requirement.

### FR-13: Opacity adjustment

The system shall allow the user to set paint opacity for a region.

**Status:** Implemented.

### FR-14: Dual-tone and multiple-region previews

The system shall support different colour or pattern settings for separate regions so the final preview can display dual-tone or other multiple-region combinations.

**Status:** Implemented.

### FR-15: Before-and-after preview

The system shall provide a preview view that presents the room image and the painted result for comparison.

**Status:** Implemented.

### FR-16: Side-by-side comparison

The system shall provide a comparison mode that allows before and after views to be inspected side by side.

**Status:** Implemented.

### FR-17: Multiple design trials

The system shall allow the user to create and save multiple independent design versions for a project.

**Status:** Implemented.

### FR-18: Save design

The system shall save a named design with its wall-selection snapshot, region settings, generated image, and creation timestamp.

**Status:** Implemented.

### FR-19: Saved-design retrieval

The system shall allow a user to view the saved designs associated with their projects.

**Status:** Implemented.

### FR-20: Download painted design

The system shall allow the user to export or download the final painted design image.

**Status:** Implemented.

### FR-21: User feedback

An authenticated user shall be able to submit an integer rating and an optional comment. The system shall validate rating range and comment length.

**Status:** Implemented.

### FR-22: Admin colour management

Administrators shall be able to create, view, update, and remove paint colours. Referenced colours shall be protected according to the existing deactivation behavior rather than silently breaking saved designs.

**Status:** Implemented.

### FR-23: Admin pattern management

Administrators shall be able to create, view, update, and remove basic pattern/design assets. Referenced patterns shall be handled safely when removal would affect existing project history.

**Status:** Implemented.

### FR-24: Admin activity overview

Administrators shall be able to view recorded login/session, upload, saved-design, and feedback activity.

**Status:** Implemented.

### FR-25: Admin saved-design overview

Administrators shall be able to view saved designs and their project, design, owner, region, and date information.

**Status:** Implemented.

### FR-26: Admin user management

Administrators shall be able to search and filter users, inspect account details and associated counts, create accounts, update account fields, and request account deletion.

**Status:** Implemented.

The approved deletion policy shall prevent deletion of the currently authenticated administrator and shall block deletion while associated projects, sessions, feedback, or system-configuration history remain.

**Status:** Implemented. Transaction-safe deletion on the supported topology is implemented; standalone MongoDB deletion requires a transaction-capable deployment and is not claimed to be race-safe.

### FR-27: Admin feedback management

Administrators shall be able to view feedback ratings and comments, identify the submitting user when available, filter by rating, and view the aggregate summary.

**Status:** Implemented.

### FR-28: System configuration management

Administrators shall be able to view supported system configurations and update values permitted by the application rules.

**Status:** Implemented.

### FR-29: Admin dashboard KPIs

The Admin Dashboard shall display:

- Total room images uploaded
- Total saved designs
- Average completed-session duration
- Average user satisfaction rating
- Total feedback submissions

**Status:** Implemented. Refresh is available manually.

### FR-30: Legacy project compatibility

Existing projects shall remain readable when an ownership-confirmation field is absent or false. Existing saved designs shall remain accessible. A legacy project shall require ownership confirmation before a new wall modification or saved design is created.

**Status:** Implemented.

---

## 5. Non-functional requirements

### NFR-01: Usability

The interface shall be simple and suitable for normal, non-technical users. Core workflows shall use clear labels, validation messages, loading/error states, and navigation.

**Status:** Implemented; final browser usability verification is not claimed.

### NFR-02: Desktop and tablet responsiveness

The interface shall remain usable on desktop and tablet viewports.

**Status:** Responsive CSS patterns exist, but device/browser verification remains to be completed in an approved environment.

### NFR-03: Image rendering

Image rendering shall preserve the uploaded image dimensions and use the HTML5 Canvas API for selection overlays and painted previews.

**Status:** Implemented. Numerical performance targets are not specified by the approved SRS or repository.

### NFR-04: Security

User credentials shall be hashed, JWT authentication shall be used with role checks, protected routes shall require authentication, and destructive/state-changing actions shall use CSRF protection.

**Status:** Implemented.

### NFR-05: Availability

The backend shall provide database readiness and process liveness checks and perform controlled shutdown when receiving supported termination signals.

**Status:** Implemented at the application level. Live EC2/Nginx/systemd and infrastructure availability require separate deployment verification.

### NFR-06: Data integrity

The system shall preserve project history, saved designs, and relationship information. Admin deletion policies shall prevent loss of associated data.

**Status:** Implemented according to the approved non-cascading deletion policy.

### NFR-07: Modularity

The application shall use separate frontend, backend, route, controller, model, middleware, validator, and service layers.

**Status:** Implemented.

### NFR-08: Maintainability

Configuration, database models, API handling, and frontend routes shall be organized consistently for maintenance.

**Status:** Implemented.

### NFR-09: Media privacy

Private room and generated-design media shall be accessible only to the owner or an administrator through the backend.

**Status:** Implemented for local room/design storage and protected routes. Existing Cloudinary references must not be automatically migrated or invalidated; their historical provider behavior requires an explicit privacy migration decision.

### NFR-10: Auditability

The system shall retain session and administrative configuration history needed for activity and configuration reporting.

**Status:** Implemented where the corresponding records exist.

---

## 6. System architecture and technology stack

### 6.1 Architecture

WallPalette uses a three-layer MERN architecture:

1. **Presentation:** React.js with Vite
2. **Application/API:** Node.js and Express.js
3. **Persistence:** MongoDB through Mongoose

The React application communicates with the Express REST API. Authentication uses JWT cookies, and protected API requests validate session state.

### 6.2 Frontend

- React.js
- Vite
- React Router
- Axios
- Lucide React icons
- HTML5 Canvas API
- CSS

### 6.3 Backend

- Node.js
- Express.js
- Mongoose
- JWT
- bcryptjs
- cookie-parser
- CORS
- Helmet
- Multer
- Supertest and Vitest for backend testing

### 6.4 Database

MongoDB is used for users, projects, colours, patterns, system configurations, sessions, and feedback.

### 6.5 Media storage

- Local storage is used for room and generated-design media.
- Production local storage requires an absolute persistent `MEDIA_STORAGE_PATH`.
- Pattern/catalogue media may use the configured public media provider or local storage.
- Existing Cloudinary references are preserved for compatibility and are not automatically migrated.

### 6.6 Deployment assumption

The approved deployment documentation identifies AWS EC2, Nginx, DuckDNS, and HTTPS with Let's Encrypt. Live deployment configuration is not part of source-code verification and shall be handled separately.

---

## 7. Hardware and software requirements

### 7.1 Development client

- Modern desktop or tablet web browser
- Network access to the frontend and API
- Node.js and npm
- Git

### 7.2 Backend host

- Node.js runtime
- MongoDB or MongoDB Atlas connection
- Writable persistent local media directory if local storage is selected
- HTTPS-capable web server for production

### 7.3 Browser requirements

The application relies on standard browser capabilities including JavaScript, HTML5 Canvas, cookies, file upload, and download APIs.

### 7.4 Minimum hardware figures

The approved SRS does not specify minimum CPU, RAM, storage capacity, network bandwidth, or image-resolution benchmarks. Such values shall not be invented without operational requirements.

---

## 8. Database overview

### 8.1 MongoDB collections

- `users`: registered accounts and roles
- `projects`: room projects, ownership declarations, wall selections, and saved designs
- `colors`: paint catalogue records
- `patterns`: pattern catalogue records
- `usersessions`: login session and inactivity/logout history
- `userfeedback`: ratings and comments
- `systemconfigs`: editable system configuration values

### 8.2 Major relationships

- A project belongs to one user.
- A project contains one current wall selection and zero or more embedded saved designs.
- Saved-design settings can refer to colours and patterns.
- Sessions and feedback belong to users.
- System configuration history can refer to the administrator who updated it.

### 8.3 Deletion policy

Project, session, feedback, and configuration history are preserved. User deletion is blocked when any of these protected references exist. The authenticated administrator cannot delete their own account.

---

## 9. External interface requirements

### 9.1 Frontend routes

Public routes:

- `/login`
- `/register`

Normal-user routes:

- `/dashboard`
- `/upload`
- `/wall-selection`
- `/preview`
- `/saved-designs`

Administrator routes:

- `/admin`
- `/admin/colours`
- `/admin/designs`
- `/admin/activity`
- `/admin/saved-designs`
- `/admin/configurations`
- `/admin/users`
- `/admin/feedback`

### 9.2 REST API groups

- `/api/auth`
- `/api/projects`
- `/api/colors`
- `/api/patterns`
- `/api/admin`
- `/api/feedback`
- `/api/health`
- `/api/health/ready`

### 9.3 External media interfaces

Public pattern assets may be exposed through configured local or Cloudinary media URLs. Private local room/design assets shall be exposed only through authenticated owner/Admin media routes.

### 9.4 Browser and canvas interface

The browser communicates with the REST API and renders room and generated-design images using HTML5 Canvas. File upload and Blob/download interfaces are used for room and final-design images.

---

## 10. Security requirements

### 10.1 Authentication

- Passwords shall be hashed with bcryptjs.
- Authentication shall use JWT cookies.
- Protected routes shall verify JWT and active session state.
- Missing or invalid sessions shall be rejected.

### 10.2 Authorization

- Normal users shall access only their permitted project resources.
- Administrators shall access the Admin Portal and admin APIs.
- Private room/design media shall be owner/Admin-gated.

### 10.3 Session protection

The system shall track active sessions and inactivity. Logout and password-change session invalidation shall close relevant active sessions as implemented.

### 10.4 CSRF protection

State-changing API requests shall use the application's CSRF protection.

### 10.5 Input and file validation

The system shall validate account data, project data, JSON selection structures, image types, image dimensions, rating values, and upload limits.

### 10.6 HTTP security

The backend uses Helmet, CORS configuration, cookie handling, private media cache headers, and centralized API error handling.

### 10.7 Secrets and configuration

JWT secrets and external credentials shall be supplied through environment configuration and shall not be committed to source control.

---

## 11. Constraints and assumptions

### 11.1 Constraints

- Wall selection is manual.
- Image processing quality and latency depend on browser and image dimensions.
- Design assets and texture options are limited to approved catalogue data.
- MongoDB transactions require transaction-capable MongoDB topology.
- Local EC2 media storage is not inherently replicated.
- Existing Cloudinary private-media references are not automatically migrated.

### 11.2 Assumptions

- Users provide valid and legible room photographs.
- Users provide accurate ownership or permission declarations.
- Normal desktop and tablet browsers support HTML5 Canvas.
- MongoDB data remains available to the application.
- Production `MEDIA_STORAGE_PATH` is configured on persistent storage.
- Nginx and process-manager configuration are maintained by the deployment operator.

### 11.3 Explicitly excluded assumptions

This SRS does not assume AI detection, AR/VR capability, 3D rendering, live lighting simulation, brightness adjustment, commerce, or mobile applications.

---

## 12. Acceptance criteria

The Phase 1 implementation shall be considered acceptable when the following workflows are demonstrable:

1. A user can register and log in successfully.
2. A normal user cannot access admin routes or APIs.
3. An admin can access the Admin Portal.
4. A user can upload a valid JPG or PNG room image after confirming ownership.
5. The user can create Brush or Polygon wall regions.
6. The user can edit saved region selections and assign colours or patterns.
7. The user can adjust opacity and use supported finishes.
8. Multiple regions can display different settings in a single preview.
9. The user can compare before and after views, including the implemented side-by-side view.
10. The user can save, reopen, and download one or more design trials.
11. A user can submit valid feedback.
12. An admin can manage active colours and patterns.
13. An admin can view activity and saved-design overview data.
14. The Admin Dashboard displays the four approved KPI categories and feedback total.
15. An admin can search/filter users, view details, create and edit users, and protect users/related data according to the deletion policy.
16. An admin can view and filter feedback.
17. Private local room and design media are denied to unauthenticated and non-owner users and permitted for owners and admins.
18. Existing projects and saved designs remain accessible after legacy ownership fields are absent.
19. Logout and password changes invalidate the relevant authenticated sessions according to the supported MongoDB topology.

The following require separate manual or deployment verification and are not accepted solely from source inspection:

- Live desktop/tablet rendering
- Live EC2, Nginx, systemd, DNS, and HTTPS behavior
- Persistent media storage after host restart
- MongoDB Atlas backup/recovery procedures
- Actual Cloudinary production privacy for historical media

---

## 13. Out-of-scope features

The following features are not included in this Phase 1 SRS:

- Automatic AI wall detection
- Augmented reality or virtual reality
- Live camera-based room visualization
- 3D room modeling
- Day/night or lighting simulation
- Brightness adjustment
- Paint purchasing
- Payment processing
- Shopping cart or checkout
- Retailer or paint-brand transaction integration
- Native mobile applications
- Advanced AI texture generation
