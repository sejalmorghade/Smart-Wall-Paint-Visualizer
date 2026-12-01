# Software Requirements Specification

# WallPalette — Smart Wall Paint Visualizer

**Tagline:** Visualize Your Space. Choose Your Shade.
**Document status:** Final Phase 1 requirements and implementation baseline
**Approved architecture:** MERN (MongoDB, Express.js, React.js with Vite, Node.js)

---

## 1. Introduction and Purpose

### 1.1 Purpose

This Software Requirements Specification (SRS) defines the approved Phase 1 requirements and implemented behavior of WallPalette, a web-based room paint and design visualizer.

It describes the system's functional requirements, non-functional requirements, architecture, interfaces, security expectations, constraints, and acceptance criteria.

The document is intended for developers, reviewers, testers, administrators, and deployment operators. It reflects the approved Phase 1 scope and does not introduce future enhancements or features outside that scope.

### 1.2 Document Basis

This document was prepared using:

- `docs/SRS_Original_Reference.md`
- The project README
- Existing React routes and pages
- Express routes and controllers
- Mongoose models
- Backend middleware, validators, and services
- Existing application workflows and test results

### 1.3 Requirement Status Notation

The following status descriptions are used throughout this document:

- **Implemented:** The requirement is supported by the application source code and/or existing application workflows.
- **Assumption:** A documented business or operational assumption that is not independently verified as an application feature.
- **Requires verification:** The source code or configuration indicates support, but separate browser, live-host, or infrastructure verification is still required.

---

## 2. Project Scope and Objectives

### 2.1 Scope

WallPalette is a web application that allows users to upload room photographs and manually preview paint colours and basic patterns on selected wall areas.

The approved Phase 1 scope includes:

- User registration, login, logout, and role-based access
- Protected room projects and private media access
- JPG and PNG room image uploads
- Manual wall-area selection using Brush and Polygon tools
- Editable and multiple wall regions
- Solid paint colours and basic patterns
- Supported paint finishes and opacity adjustment
- Dual-tone and multiple-region previews
- Before-and-after and side-by-side comparison
- Multiple design trials
- Saving, reviewing, and downloading painted designs
- User feedback submission
- Administrator management of colours, patterns, users, feedback, activity, saved designs, and supported system configurations
- Admin dashboard KPIs for uploaded images, saved designs, session duration, and user satisfaction

### 2.2 Objectives

The primary objectives are to:

- Help users evaluate paint choices using their own room photographs.
- Provide manual wall selection as the approved alternative to automatic wall detection.
- Support multiple editable wall regions and design trials.
- Allow users to compare different paint combinations before making a decision.
- Preserve project, saved-design, authentication, and session information.
- Provide separate user and administrator workflows.
- Restrict access to private room and design media according to ownership and administrator permissions.

### 2.3 Project Boundaries

WallPalette is a web-only application.

The following features are outside the approved Phase 1 scope:

- Automatic AI-based wall detection
- Augmented Reality (AR) or Virtual Reality (VR)
- 3D room visualization
- Live camera-based room visualization
- Lighting or day/night simulation
- Brightness adjustment
- Paint purchasing or online checkout
- Payment processing
- Shopping cart functionality
- Retailer or paint-brand transaction integration
- Native Android or iOS applications

---

## 3. Intended Users and User Roles

### 3.1 Normal User

Normal users can:

- Register and log in.
- View their user dashboard.
- Upload and view their own room projects.
- Confirm authorization to use uploaded photographs.
- Select wall regions using Brush or Polygon tools.
- Edit wall selections.
- Apply colours, patterns, finishes, and opacity settings.
- Preview and compare painted designs.
- Save multiple design versions.
- View and download saved designs.
- Submit feedback.
- Log out.

**Status:** Implemented.

### 3.2 Administrator

Administrators can:

- Access the Admin Portal.
- View dashboard KPIs.
- Create, view, update, and remove eligible paint colours.
- Manage patterns and design assets.
- View user activity and session information.
- View saved-design overview information.
- Search and filter users.
- View user account details and associated counts.
- Create and update eligible user accounts.
- Request deletion of eligible user accounts according to the deletion policy.
- View feedback and aggregate feedback ratings.
- Review and update supported system configurations.
- Log out.

**Status:** Implemented.

### 3.3 Registration and Role Assignment

Public registration assigns the normal `user` role. A role value submitted through public registration cannot be used to create an administrator account.

Administrator accounts are provisioned through the approved administrative or seed process.

**Status:** Implemented.

---

## 4. Functional Requirements

### FR-01: User Registration

The system shall provide a registration form accepting a user's name, email address, password, and password confirmation.

It shall validate the submitted information and prevent registration using an email address that is already registered.

**Status:** Implemented.

### FR-02: User Login

The system shall authenticate registered users using their email address and password.

After successful authentication, the system shall create or activate a session and issue an HttpOnly JWT authentication cookie.

**Status:** Implemented.

### FR-03: Current-User and Logout Workflows

The system shall allow authenticated users to retrieve their current account information.

Users shall be able to log out. Logout shall close the active session and clear the authentication cookie.

**Status:** Implemented.

### FR-04: Role-Based Access

The system shall restrict normal-user routes and administrator routes according to the authenticated user's role.

Unauthorized users shall not be permitted to access protected resources.

**Status:** Implemented.

### FR-05: JPG/PNG Room Image Upload

The system shall allow an authenticated user to upload a room photograph in JPG or PNG format and create a project.

The system shall validate supported image types and configured upload constraints.

**Status:** Implemented.

### FR-06: Uploaded-Image Ownership Declaration

Before creating a project, the system shall require the user to confirm that the uploaded photograph is owned by them or that they have permission to use it.

The application shall store the ownership declaration and its timestamp. It shall not independently verify legal ownership.

**Status:** Implemented as a user declaration.

### FR-07: Manual Brush Wall Selection

The system shall allow users to draw wall regions manually using the Brush tool.

**Status:** Implemented.

### FR-08: Manual Polygon Wall Selection

The system shall allow users to define wall regions manually using the Polygon tool.

**Status:** Implemented.

### FR-09: Editable Multiple Wall Regions

The system shall support multiple wall regions within a project.

Users shall be able to create, edit, and save wall-region selections.

**Status:** Implemented.

### FR-10: Solid Paint Colours

The system shall allow users to apply an active paint colour from the administrator-managed colour catalogue to a selected wall region.

**Status:** Implemented.

### FR-11: Basic Patterns

The system shall allow users to apply an active basic pattern from the administrator-managed pattern catalogue to a selected wall region.

**Status:** Implemented.

### FR-12: Supported Finishes

The system shall support the finish values defined by the application and allow users to apply finishes available for the selected colour.

The available finish list is maintained as an application-level configuration rather than a separately configurable Phase 1 catalogue.

**Status:** Implemented.

### FR-13: Opacity Adjustment

The system shall allow users to adjust paint opacity for a selected wall region.

**Status:** Implemented.

### FR-14: Dual-Tone and Multiple-Region Previews

The system shall support different colour or pattern settings for separate wall regions.

This shall allow users to preview dual-tone and other multiple-region paint combinations.

**Status:** Implemented.

### FR-15: Before-and-After Preview

The system shall provide a preview that allows users to compare the original room photograph with the painted result.

**Status:** Implemented.

### FR-16: Side-by-Side Comparison

The system shall provide a comparison mode that presents original and painted views side by side.

**Status:** Implemented.

### FR-17: Multiple Design Trials

The system shall allow users to create and save multiple design versions for a project.

Each saved version shall preserve its own design settings and generated result.

**Status:** Implemented.

### FR-18: Save Design

The system shall allow users to save a named design containing the applicable wall-selection snapshot, region settings, generated image, and creation timestamp.

**Status:** Implemented.

### FR-19: Saved-Design Retrieval

The system shall allow users to view and retrieve saved designs associated with their projects.

**Status:** Implemented.

### FR-20: Download Painted Design

The system shall allow users to export or download the final painted design image.

**Status:** Implemented.

### FR-21: User Feedback

Authenticated users shall be able to submit an integer rating and an optional comment.

The system shall validate the rating range and comment length.

**Status:** Implemented.

### FR-22: Admin Colour Management

Administrators shall be able to create, view, update, and remove paint colours.

When a colour is referenced by existing project or design data, the application shall use its deactivation behavior to avoid silently breaking existing references.

**Status:** Implemented.

### FR-23: Admin Pattern Management

Administrators shall be able to create, view, update, and remove basic patterns and design assets.

Pattern removal shall respect existing references and use the application's safe deactivation behavior where required.

**Status:** Implemented.

### FR-24: Admin Activity Overview

Administrators shall be able to view recorded login/session, upload, saved-design, and feedback activity where the corresponding records are available.

**Status:** Implemented.

### FR-25: Admin Saved-Design Overview

Administrators shall be able to view saved-design information, including relevant project, design, owner, region, and date details.

**Status:** Implemented.

### FR-26: Admin User Management

Administrators shall be able to:

- Search and filter users.
- View account details and associated counts.
- Create eligible accounts.
- Update supported account fields.
- Request deletion of eligible accounts.

The deletion policy shall prevent deletion of the currently authenticated administrator and shall block deletion when protected associated projects, sessions, feedback, or system-configuration history remain.

Deletion safeguards rely on transaction-capable MongoDB deployment support where transactional operations are required. Standalone MongoDB deployments shall not be treated as providing equivalent transaction guarantees.

**Status:** Implemented, subject to the supported MongoDB topology.

### FR-27: Admin Feedback Management

Administrators shall be able to view feedback ratings and comments, identify the submitting user when available, filter feedback by rating, and view aggregate feedback information.

**Status:** Implemented.

### FR-28: System Configuration Management

Administrators shall be able to view supported system configurations and update values permitted by the application's validation and authorization rules.

**Status:** Implemented.

### FR-29: Admin Dashboard KPIs

The Admin Dashboard shall display the following metrics:

- Total room images uploaded
- Total saved designs
- Average completed-session duration
- Average user satisfaction rating
- Total feedback submissions

Dashboard information shall support manual refresh.

**Status:** Implemented.

### FR-30: Legacy Project Compatibility

The system shall preserve access to existing projects when an ownership-confirmation field is absent or false.

Existing saved designs shall remain accessible. A legacy project shall require ownership confirmation before a new wall modification or saved design is created.

**Status:** Implemented.

---

## 5. Non-Functional Requirements

### NFR-01: Usability

The interface shall be understandable and suitable for non-technical users.

Core workflows shall provide clear labels, validation messages, navigation, and appropriate loading and error states.

**Status:** Implemented. Final browser usability verification across all supported devices remains separate.

### NFR-02: Desktop and Tablet Responsiveness

The interface shall remain usable on desktop and tablet screen sizes.

**Status:** Responsive CSS patterns are implemented. Complete device and browser verification remains pending.

### NFR-03: Image Rendering

The application shall use the HTML5 Canvas API for wall-selection overlays and painted previews.

Image rendering shall use the uploaded room photograph and its dimensions.

**Status:** Implemented. Specific numerical performance targets are not defined by the approved Phase 1 requirements.

### NFR-04: Application Security

The application shall hash user passwords, use JWT-based authentication, enforce role checks, protect private routes, and apply CSRF protection to supported state-changing requests.

**Status:** Implemented at the application level. Secure production transport also requires HTTPS.

### NFR-05: Availability and Health Monitoring

The backend shall provide process liveness and database readiness checks.

It shall support controlled shutdown when receiving supported termination signals.

**Status:** Implemented at the application level. Infrastructure availability depends on the deployment environment.

### NFR-06: Data Integrity

The system shall preserve project history, saved designs, and relevant relationship information.

Administrator deletion policies shall prevent deletion when protected associated records remain.

**Status:** Implemented according to the application's non-cascading deletion safeguards and supported database topology.

### NFR-07: Modularity

The application shall organize frontend, backend, routes, controllers, models, middleware, validators, and services into separate logical layers.

**Status:** Implemented.

### NFR-08: Maintainability

Configuration, database models, API handling, and frontend routes shall follow a consistent project structure to support maintenance and future development.

**Status:** Implemented.

### NFR-09: Media Privacy

Private room photographs and generated-design media shall be accessible only to the project owner or an authorized administrator through protected backend media routes.

Public catalogue pattern assets may use configured public media URLs.

**Status:** Implemented for protected local room/design media and their access routes. Existing media references are not automatically migrated between storage providers.

### NFR-10: Auditability

The system shall retain session and administrative configuration records needed for activity and configuration reporting.

**Status:** Implemented where corresponding records are available.

---

## 6. System Architecture and Technology Stack

### 6.1 Architecture

WallPalette follows a three-layer MERN architecture:

1. **Presentation Layer:** React.js with Vite
2. **Application/API Layer:** Node.js and Express.js
3. **Persistence Layer:** MongoDB through Mongoose

The React frontend communicates with the Express REST API. Authentication uses JWT cookies, and protected API requests validate authentication and session state.

### 6.2 Frontend Technologies

- React.js
- Vite
- React Router
- Axios
- Lucide React icons
- HTML5 Canvas API
- CSS

### 6.3 Backend Technologies

- Node.js
- Express.js
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- cookie-parser
- CORS
- Helmet
- Multer
- Vitest and Supertest for testing

### 6.4 Database

MongoDB stores:

- User accounts
- Room projects
- Paint colours
- Patterns
- System configurations
- User sessions
- User feedback

### 6.5 Media Storage

- Local storage is used for room photographs and generated-design media.
- Production local storage requires an absolute, persistent `MEDIA_STORAGE_PATH`.
- Pattern/catalogue media may use the configured public media provider or local storage.
- Cloudinary is optional and is not required for the current room/design media storage approach.
- Existing media references are not automatically migrated when changing storage providers.

### 6.6 Deployment Architecture

The documented deployment environment uses:

- AWS EC2 for application hosting
- Nginx as the web server and reverse proxy
- MongoDB Atlas for database hosting
- DuckDNS for the configured free subdomain

The current deployment URL is:

`http://wallpalette.duckdns.org`

DNS resolution and HTTP access have been verified. HTTPS/SSL configuration has not been verified and remains a deployment requirement before treating the public deployment as secure for credential-based use.

Deployment status is maintained separately from application source-code requirements.

---

## 7. Hardware and Software Requirements

### 7.1 Development Client Requirements

- Modern desktop or tablet web browser
- Network access to the frontend and backend API
- Node.js runtime
- npm
- Git

### 7.2 Backend Host Requirements

- Supported Node.js runtime
- MongoDB or MongoDB Atlas connection
- Writable persistent local media directory when local storage is selected
- Web server or reverse proxy for frontend and API access
- HTTPS support for secure production authentication

### 7.3 Browser Requirements

The application relies on standard browser capabilities, including:

- JavaScript
- HTML5 Canvas
- Cookies
- File upload
- Image rendering
- Blob and download APIs

### 7.4 Minimum Hardware Specifications

The approved Phase 1 SRS does not define minimum CPU, RAM, storage capacity, network bandwidth, or image-resolution performance benchmarks.

Such values shall not be treated as fixed requirements without separate operational specifications.

---

## 8. Database Overview

### 8.1 MongoDB Collections

The application uses the following main collections:

- `users`: registered accounts and roles
- `projects`: room projects, ownership declarations, wall selections, and embedded saved designs
- `colors`: paint catalogue records
- `patterns`: pattern catalogue records
- `usersessions`: login session and inactivity/logout history
- `userfeedback`: user ratings and comments
- `systemconfigs`: supported system configuration values

### 8.2 Major Relationships

- A project belongs to one user.
- A project contains its current wall selection and zero or more embedded saved designs.
- Saved-design settings may reference colours and patterns.
- User sessions belong to users.
- Feedback records belong to users.
- System configuration records may reference the administrator who last updated them.

### 8.3 Deletion Policy

Project, session, feedback, and configuration history are protected from deletion through the application's user-deletion safeguards.

User deletion is blocked when protected associated records remain. The currently authenticated administrator cannot delete their own account.

Transactional guarantees depend on a transaction-capable MongoDB deployment.

---

## 9. External Interface Requirements

### 9.1 Frontend Routes

The application provides the following route groups.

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

### 9.2 REST API Groups

The backend provides the following API groups:

- `/api/auth`
- `/api/projects`
- `/api/colors`
- `/api/patterns`
- `/api/admin`
- `/api/feedback`
- `/api/health`
- `/api/health/ready`

### 9.3 External Media Interfaces

Public pattern assets may be exposed through configured local or Cloudinary media URLs.

Private local room photographs and generated-design assets shall be served through authenticated owner/admin media routes.

### 9.4 Browser and Canvas Interface

The browser communicates with the REST API and renders room photographs and generated-design images using HTML5 Canvas.

File upload and browser Blob/download interfaces are used for room photographs and final design images.

---

## 10. Security Requirements

### 10.1 Authentication

- User passwords shall be hashed using bcryptjs.
- Authentication shall use JWT cookies.
- Protected routes shall validate the JWT and active session state.
- Missing, expired, or invalid authentication shall be rejected.

### 10.2 Authorization

- Normal users shall access only resources permitted to their accounts.
- Administrators shall access the Admin Portal and authorized admin APIs.
- Private room and design media shall be restricted to the owner or an administrator.

### 10.3 Session Protection

The system shall track active sessions and supported inactivity behavior.

Logout and password-change session invalidation shall close the relevant active sessions according to the implemented application rules.

### 10.4 CSRF Protection

State-changing API requests shall use the application's CSRF protection mechanism.

### 10.5 Input and File Validation

The system shall validate supported account data, project data, wall-selection structures, image types, image dimensions, rating values, comment length, and configured upload limits.

### 10.6 HTTP and API Security

The backend uses security middleware and controls, including:

- Helmet
- CORS configuration
- Cookie handling
- CSRF protection
- Rate limiting
- Private-media cache controls
- Centralized API error handling

Production access shall use HTTPS to protect authentication credentials and session cookies in transit.

### 10.7 Secrets and Configuration

JWT secrets, database credentials, and external service credentials shall be supplied through environment configuration.

Secrets and production environment files shall not be committed to source control.

---

## 11. Constraints and Assumptions

### 11.1 Constraints

- Wall selection is manual.
- Image rendering performance depends on browser capabilities and image dimensions.
- Available colours and patterns are limited to the configured catalogue.
- MongoDB transactions require a transaction-capable deployment topology.
- Local EC2 media storage is not automatically replicated.
- Changing media providers does not automatically migrate existing media files or references.
- HTTPS must be configured separately at the deployment layer.

### 11.2 Assumptions

- Users provide valid and usable room photographs.
- Users provide accurate ownership or permission declarations.
- Supported desktop and tablet browsers provide HTML5 Canvas functionality.
- MongoDB remains accessible to the application.
- Production `MEDIA_STORAGE_PATH` points to persistent storage.
- Nginx and process-manager configuration are maintained by the deployment operator.
- Production credentials and secrets are configured securely outside the source repository.

### 11.3 Explicitly Excluded Assumptions

This SRS does not assume the availability of AI wall detection, AR/VR, 3D rendering, live lighting simulation, brightness adjustment, commerce, payment processing, retailer integration, or native mobile applications.

---

## 12. Acceptance Criteria

The Phase 1 application shall be evaluated against the following functional acceptance criteria:

1. A user can register an account with valid information.
2. A registered user can log in and access permitted user features.
3. A normal user cannot access administrator routes or APIs.
4. An administrator can access the Admin Portal.
5. A user can upload a valid JPG or PNG room photograph after confirming ownership or permission.
6. A user can create wall regions using the Brush tool.
7. A user can create wall regions using the Polygon tool.
8. A user can edit and save wall-region selections.
9. A user can apply supported colours and patterns to selected regions.
10. A user can adjust opacity and use supported finishes.
11. Multiple wall regions can display different paint settings in one preview.
12. A user can compare original and painted views, including the implemented side-by-side view.
13. A user can save, reopen, and download one or more design trials.
14. A user can submit valid feedback.
15. An administrator can create, update, and remove eligible colours and patterns.
16. An administrator can view activity and saved-design overview information.
17. The Admin Dashboard displays the implemented KPI categories and feedback total.
18. An administrator can search and filter users, view account details, create and update eligible accounts, and apply the defined deletion safeguards.
19. An administrator can view and filter feedback.
20. Private local room and design media are denied to unauthenticated and unauthorized non-owner users and permitted to owners and administrators.
21. Existing projects and saved designs remain accessible when legacy ownership-confirmation fields are absent.
22. Logout and password changes invalidate the relevant authenticated sessions according to the supported MongoDB deployment topology.

These functional criteria shall be tested in an environment with the required database and authentication configuration.

The following items require separate manual or deployment verification and shall not be considered complete solely from source-code inspection or automated test results:

- Full desktop and tablet browser verification
- Complete authenticated end-to-end testing on the live deployment
- HTTPS and SSL certificate configuration
- Live EC2, Nginx, systemd, and DNS behavior after future infrastructure changes
- Persistent media availability after a host restart
- MongoDB Atlas backup and recovery procedures
- Privacy behavior of any historical media stored through an external provider

---

## 13. Out-of-Scope Features

The following features are explicitly excluded from the approved Phase 1 scope:

- Automatic AI wall detection
- Augmented Reality (AR)
- Virtual Reality (VR)
- Live camera-based room visualization
- 3D room modeling
- Day/night or lighting simulation
- Brightness adjustment
- AI-generated textures or advanced AI design generation
- Paint purchasing
- Payment processing
- Shopping cart or checkout
- Retailer or paint-brand transaction integration
- Native Android or iOS applications
- Advanced automated room measurement

These features may be considered separately as future enhancements, but they are not part of the Phase 1 implementation or acceptance criteria.
