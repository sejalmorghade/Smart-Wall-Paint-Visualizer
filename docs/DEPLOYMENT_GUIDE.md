# WallPalette — Deployment Guide

**Project:** WallPalette — Smart Wall Paint Visualizer
**Phase:** 1
**Stack:** MERN (MongoDB, Express.js, React.js with Vite, Node.js)
**Version:** 1.0.0

## Deployment Status Labels

| Label                       | Meaning                                                                             |
| --------------------------- | ----------------------------------------------------------------------------------- |
| Verified                    | Confirmed through repository checks or deployment verification                      |
| Owner-reported              | Reported during project deployment but not independently reverified                 |
| Pending                     | Requires additional operator or server verification                                 |
| Not available in repository | Infrastructure configuration or secret values are maintained outside the repository |

---

## 1. Deployment Overview

### 1.1 Application Architecture

WallPalette uses a three-part deployment architecture:

1. React/Vite frontend served as static files through Nginx.
2. Node.js/Express backend providing REST API functionality.
3. MongoDB Atlas storing application data.

| Component                         | Purpose                                              | Status                                                                     |
| --------------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------- |
| React/Vite frontend               | Browser interface and static production build        | Verified                                                                   |
| Node.js/Express backend           | REST API, authentication, uploads, and authorization | Verified                                                                   |
| MongoDB/Mongoose                  | Application database                                 | Verified                                                                   |
| MongoDB Atlas                     | Production database                                  | Verified                                                                   |
| AWS EC2 t3.micro                  | Application host                                     | Owner-reported / deployment verified                                       |
| Amazon Linux 2023                 | Server operating system                              | Owner-reported                                                             |
| Nginx                             | Static frontend serving and API reverse proxy        | Verified during deployment                                                 |
| systemd `wallpalette`             | Backend process management                           | Verified during deployment                                                 |
| DuckDNS `wallpalette.duckdns.org` | Free domain name                                     | Verified DNS resolution                                                    |
| Local `MEDIA_STORAGE_PATH`        | Room and saved-design media storage                  | Verified configuration requirement; persistence requires host verification |
| Cloudinary                        | Optional public catalogue pattern media              | Optional; not required for room/design uploads                             |

### 1.2 Local Development Configuration

| Component            | Default                                    |
| -------------------- | ------------------------------------------ |
| Frontend             | `http://localhost:5173`                    |
| Backend              | `http://localhost:5000`                    |
| MongoDB              | `mongodb://127.0.0.1:27017/wallpalette`    |
| Local media fallback | `backend/uploads`                          |
| Frontend API base    | `/api` when `VITE_API_BASE_URL` is not set |

Vite proxies `/api` and `/uploads` requests to the backend during local development.

### 1.3 Production Configuration

The production deployment uses:

- AWS EC2 as the application host.
- Nginx for serving the frontend and forwarding backend requests.
- Node.js and Express for backend services.
- MongoDB Atlas for application data.
- Local media storage for room images and saved designs.
- DuckDNS for the application domain.

Production environment requirements:

- `NODE_ENV=production`
- `MONGODB_URI`
- `JWT_SECRET`
- `MEDIA_STORAGE_PATH`
- `FRONTEND_URL`

The production frontend is built into static files and served by Nginx.

The backend runs behind the configured reverse proxy.

**Important:** The current domain-based deployment is available over HTTP. HTTPS/SSL configuration and Let's Encrypt certificate installation have not been verified as completed. Do not assume HTTPS is active.

---

## 2. Production Prerequisites

### 2.1 AWS EC2 Requirements

| Requirement               | Status                    | Notes                                                                 |
| ------------------------- | ------------------------- | --------------------------------------------------------------------- |
| EC2 Linux host            | Verified / owner-reported | Application deployed on EC2                                           |
| Instance type             | Owner-reported            | t3.micro                                                              |
| Amazon Linux 2023         | Owner-reported            | Reported operating system                                             |
| SSH access                | Required                  | Use an approved SSH key                                               |
| Security group            | Required                  | Allow only required network ports                                     |
| Persistent media location | Required                  | `MEDIA_STORAGE_PATH` must point to an appropriate persistent location |

Do not expose MongoDB or unnecessary application ports to the public internet.

### 2.2 Node.js and npm

The repository does not declare an exact Node.js or npm version.

Before deployment, inspect the installed versions:

```bash
node --version
npm --version
```

Use a Node.js/npm installation compatible with the package dependencies.

Do not upgrade the production runtime without checking compatibility.

### 2.3 MongoDB Atlas

MongoDB Atlas is used as the production database.

The following must be configured:

- An Atlas cluster.
- An application database user.
- A valid MongoDB connection string.
- Network access allowing the EC2 host to connect.
- A transaction-capable topology for operations that require database transactions.

### 2.4 Domain and Network

| Item                                        | Status                      |
| ------------------------------------------- | --------------------------- |
| DuckDNS subdomain `wallpalette.duckdns.org` | Verified                    |
| DNS resolution to EC2 public IP             | Verified during deployment  |
| HTTP application access                     | Verified                    |
| HTTPS/SSL                                   | Pending                     |
| HTTP-to-HTTPS redirect                      | Pending                     |
| DuckDNS update mechanism                    | Not available in repository |

---

## 3. MongoDB Atlas Setup

### 3.1 Database Configuration

Set the production database connection using:

```dotenv
MONGODB_URI=<MongoDB Atlas connection string>
```

Never commit the actual connection string to source control or include it in documentation.

### 3.2 Network Access

MongoDB Atlas configuration steps:

1. Open the MongoDB Atlas project.
2. Confirm the production cluster.
3. Create a database user for the application.
4. Assign only the permissions required by the application.
5. Add the EC2 public IP to the Atlas network access list, or configure another approved network-access method.
6. Store the database credentials in the protected backend environment.
7. Verify the application can connect to the database.
8. Confirm that the deployment topology supports required transactions.

Do not expose database credentials in:

- Git repositories.
- Frontend environment variables.
- Public documentation.
- Application logs.
- Shared terminal screenshots.

### 3.3 Transaction Support

Some protected operations, including safe user deletion and atomic password/session updates, require transaction support.

Use MongoDB Atlas or another transaction-capable MongoDB deployment for these guarantees.

A standalone MongoDB instance does not provide the transaction guarantees required by these operations.

### 3.4 Seed Administrator

The seed implementation is maintained in:

```text
backend/utils/seed.js
```

Run the seed script using:

```bash
npm --prefix backend run seed
```

The seed script uses the following environment variables:

| Variable              | Purpose                     |
| --------------------- | --------------------------- |
| `SEED_ADMIN_NAME`     | Seed administrator name     |
| `SEED_ADMIN_EMAIL`    | Seed administrator email    |
| `SEED_ADMIN_PASSWORD` | Seed administrator password |

Before running the seed script:

1. Configure the three seed variables.
2. Use an approved administrator email.
3. Set a strong password.
4. Confirm the target database connection.
5. Run the seed script only during an approved setup or maintenance operation.

The seed script:

- Creates an Admin account if the configured email does not already exist.
- Does not automatically update an existing Admin account.
- Seeds starter colours when the colour collection is empty.
- Seeds starter patterns when the pattern collection is empty.

**Security notes:**

- Do not rely on development credentials for production.
- Do not publish administrator credentials.
- Do not run the seed script just to change an existing Admin password or role.
- Store production seed credentials securely.
- Review the current seed implementation before repeating a production seed operation.

---

## 4. EC2 Server Preparation

### 4.1 Operating System

The deployed server uses Amazon Linux 2023 according to the deployment environment information.

The repository does not contain a complete server provisioning script.

### 4.2 Initial Server Inspection

After obtaining approved SSH access, run:

```bash
uname -a
cat /etc/os-release
node --version
npm --version
git --version
nginx -v
systemctl status wallpalette --no-pager
```

The `wallpalette` service check applies to the existing deployed server where that service is configured.

### 4.3 Package Availability

To inspect package availability on Amazon Linux 2023:

```bash
sudo dnf list git
sudo dnf list nginx
sudo dnf list nodejs
```

Before installing or upgrading packages:

1. Confirm the approved Node.js version.
2. Confirm Git availability.
3. Confirm Nginx availability.
4. Check application compatibility.
5. Avoid unapproved production runtime changes.

### 4.4 Project Checkout

The deployment repository is:

`https://github.com/sejalmorghade/Smart-Wall-Paint-Visualizer`

The production checkout location must be confirmed on the EC2 host.

Example workflow from the existing deployment directory:

```bash
cd ~/Smart-Wall-Paint-Visualizer
git status --short
git pull --ff-only
```

Do not overwrite or delete environment files during an update.

The repository does not contain a Dockerfile or a complete automated EC2 provisioning script.

---

## 5. Environment Configuration

Backend environment configuration is loaded from:

```text
backend/.env
```

Use `backend/.env.example` as the configuration reference.

### 5.1 Backend Environment Variables

| Variable                | Requirement                        | Purpose                                              |
| ----------------------- | ---------------------------------- | ---------------------------------------------------- |
| `NODE_ENV`              | Required for production deployment | Enables production behavior                          |
| `PORT`                  | Optional; defaults to `5000`       | Backend HTTP port                                    |
| `MONGODB_URI`           | Required in production             | MongoDB connection string                            |
| `JWT_SECRET`            | Required in production             | Signs and verifies JWT authentication cookies        |
| `JWT_EXPIRES_IN`        | Optional; defaults to `7d`         | JWT expiration duration                              |
| `FRONTEND_URL`          | Recommended in production          | Allowed frontend origin for CORS and CSRF validation |
| `CLOUDINARY_CLOUD_NAME` | Optional                           | Cloudinary public catalogue configuration            |
| `CLOUDINARY_API_KEY`    | Optional                           | Cloudinary API key                                   |
| `CLOUDINARY_API_SECRET` | Optional                           | Cloudinary API secret                                |
| `MEDIA_STORAGE_PATH`    | Required in production             | Absolute local media storage path                    |
| `SEED_ADMIN_NAME`       | Required when running seed         | Administrator name                                   |
| `SEED_ADMIN_EMAIL`      | Required when running seed         | Administrator email                                  |
| `SEED_ADMIN_PASSWORD`   | Required when running seed         | Administrator password                               |

### 5.2 Production Environment Example

The following is a template only. Replace placeholders with approved values.

```dotenv
NODE_ENV=production
PORT=5000
MONGODB_URI=<Atlas URI>
JWT_SECRET=<strong unique secret>
JWT_EXPIRES_IN=7d
FRONTEND_URL=<deployed frontend origin>
MEDIA_STORAGE_PATH=/var/lib/wallpalette/uploads

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

SEED_ADMIN_NAME=
SEED_ADMIN_EMAIL=
SEED_ADMIN_PASSWORD=
```

Never commit real credentials.

### 5.3 JWT and CSRF Configuration

- Use a strong and unique production `JWT_SECRET`.
- Configure `FRONTEND_URL` to match the deployed frontend origin.
- Production authentication cookies use secure and `SameSite=None` behavior.
- Development authentication cookies use `SameSite=Lax`.
- The backend issues a readable CSRF cookie.
- State-changing requests include the `X-CSRF-Token` header.
- CORS and CSRF origin configuration must match the deployed frontend.

### 5.4 Media Storage Configuration

`MEDIA_STORAGE_PATH` must be an absolute path.

Example:

```text
/var/lib/wallpalette/uploads
```

This is an example path, not a claim about the exact deployed EC2 directory.

The backend initializes the following directories:

```text
uploads/
├── rooms/
├── designs/
└── patterns/
```

The backend performs a write/delete check during startup.

### 5.5 Frontend Environment Variable

The frontend configuration template is:

```text
frontend/.env.example
```

The supported variable is:

| Variable            | Purpose               |
| ------------------- | --------------------- |
| `VITE_API_BASE_URL` | Frontend API base URL |

The frontend code defaults to `/api` if the variable is not configured.

Never place secrets in `VITE_*` variables because they become available in browser-side assets.

---

## 6. Application Installation and Build

### 6.1 Install Dependencies

From the project root:

```bash
npm run install:all
```

This installs backend and frontend dependencies.

### 6.2 Build the Frontend

Run:

```bash
npm run build:frontend
```

This creates the production frontend build in:

```text
frontend/dist/
```

The generated files are served by Nginx.

### 6.3 Start the Backend

The backend start command is:

```bash
npm --prefix backend start
```

This executes the backend start script.

Before the application begins listening, the backend initializes media storage, connects to MongoDB, and ensures default system configurations exist.

### 6.4 Production Process Management

The deployed backend uses the `wallpalette` systemd service.

The systemd unit file is maintained on the server and is not included in the repository.

The service must be configured to:

- Use the correct application working directory.
- Load the production backend environment.
- Run under the approved service account.
- Restart according to the operator-approved policy.
- Start after required dependencies are available.

---

## 7. Backend Service Management

### 7.1 Inspect the Existing Service

On the deployed EC2 host:

```bash
sudo systemctl status wallpalette --no-pager
sudo systemctl is-enabled wallpalette
```

### 7.2 View Backend Logs

```bash
journalctl -u wallpalette --no-pager -n 100
```

### 7.3 Restart the Backend

Only after reviewing the deployment and obtaining approval:

```bash
sudo systemctl restart wallpalette
sudo systemctl status wallpalette --no-pager
```

### 7.4 Important Notes

- Do not assume the systemd unit file is part of the Git repository.
- Do not overwrite production environment configuration.
- Review application logs after restarting.
- Confirm MongoDB readiness before declaring the backend healthy.

---

## 8. Nginx Configuration

### 8.1 Nginx Responsibilities

Nginx is used in the deployment to:

- Serve the React/Vite production build.
- Forward `/api` requests to the backend.
- Forward `/uploads` requests to the backend.
- Provide the public web entry point.

The `/uploads` proxy is important because private room and saved-design media must pass through backend authorization.

### 8.2 Frontend Build Location

The frontend production build is generated at:

```text
frontend/dist/
```

The deployed Nginx static root is configured on the server.

### 8.3 Inspect Nginx

Run:

```bash
sudo nginx -T
sudo nginx -t
sudo systemctl status nginx --no-pager
```

The exact Nginx configuration is server-managed and is not included in the repository.

Do not modify active production Nginx configuration without an approved procedure.

### 8.4 Reload Nginx

If a configuration change is approved, validate it first:

```bash
sudo nginx -t
```

Then reload:

```bash
sudo systemctl reload nginx
```

---

## 9. Domain and DNS Configuration

### 9.1 Deployed Domain

The application uses the free DuckDNS subdomain:

```text
wallpalette.duckdns.org
```

The domain is configured to point to the EC2 public IP.

### 9.2 DNS Verification

Run:

```bash
nslookup wallpalette.duckdns.org
```

The resolved IP should match the current EC2 public IP.

The public IP may change if the EC2 instance is stopped and restarted without an Elastic IP or another stable-IP arrangement.

### 9.3 HTTP Verification

Check domain reachability:

```bash
curl -I http://wallpalette.duckdns.org
```

The application should return a successful HTTP response when the DNS record, Nginx service, and frontend deployment are functioning correctly.

### 9.4 DuckDNS Update Mechanism

The DuckDNS token and any updater script, scheduled task, or cron configuration are not stored in the repository.

Keep the DuckDNS token private.

If the EC2 public IP changes, verify and update the DNS record through the approved DuckDNS process.

---

## 10. HTTPS and SSL Status

The current domain-based deployment has been verified over HTTP.

The application is accessible using:

```text
http://wallpalette.duckdns.org
```

HTTPS/SSL installation and Let's Encrypt certificate configuration have not been verified as completed.

| Item                          | Status                     |
| ----------------------------- | -------------------------- |
| Domain-based HTTP access      | Verified                   |
| DuckDNS resolution            | Verified during deployment |
| HTTPS certificate             | Pending                    |
| Let's Encrypt installation    | Pending                    |
| HTTP-to-HTTPS redirect        | Pending                    |
| Automatic certificate renewal | Pending                    |

Do not describe the application as HTTPS-secured until the following checks are completed:

1. Install and configure an approved SSL certificate.
2. Confirm that the certificate is valid for `wallpalette.duckdns.org`.
3. Verify that the certificate has not expired.
4. Confirm HTTPS access in a browser.
5. Configure and verify HTTP-to-HTTPS redirection.
6. Confirm the certificate renewal procedure.

Until then, use the HTTP deployment URL and avoid entering sensitive credentials on an untrusted network.

---

## 11. Persistent Media Storage

### 11.1 Storage Requirements

Room images and generated saved-design images use local storage.

Production requires an absolute `MEDIA_STORAGE_PATH`.

The backend:

- Creates the required media directories.
- Performs a write/delete probe during startup.
- Stores uploaded room and design images locally.
- Uses generated filenames for uploaded media.

### 11.2 Directory Permissions

The backend service account must have permission to write to the configured media directory.

The operator can inspect the path using:

```bash
namei -l /approved/persistent/media/path
```

The actual path and service user must be confirmed on the server.

### 11.3 Private Media Authorization

The following routes serve private media:

```text
/uploads/rooms/:filename
/uploads/designs/:filename
```

These routes require authentication.

Access is allowed to:

- The owner of the project.
- An authorized Admin.

Unauthenticated users receive an authentication error. Authenticated users without ownership/Admin permission receive an authorization error.

Private media responses use:

```text
Cache-Control: private, no-store
```

### 11.4 Public Pattern Media

Pattern catalogue images are served through:

```text
/uploads/patterns/:filename
```

Pattern media is public catalogue content.

### 11.5 Cloudinary

Cloudinary is optional and intended for public catalogue pattern media.

New room images and saved-design images use local storage.

Cloudinary is not required for the current production media configuration.

### 11.6 Persistence Verification

The following checks require server-level verification:

| Check                                  | Status       |
| -------------------------------------- | ------------ |
| Media directory exists                 | Pending      |
| Backend service can write to directory | Pending      |
| Media survives backend restart         | Pending      |
| Media survives EC2 restart             | Pending      |
| Media backup exists                    | Not verified |
| Media restore procedure exists         | Not verified |

A successful application upload does not, by itself, prove that media storage is backed up or survives instance replacement.

---

## 12. Deployment Verification

### 12.1 Latest Recorded Automated Test Results

The latest recorded test results are:

| Verification              | Result       |
| ------------------------- | ------------ |
| Backend tests             | 51/51 passed |
| Frontend tests            | 8/8 passed   |
| Frontend production build | Successful   |
| `git diff --check`        | Clean        |

Refer to `docs/TESTING_VERIFICATION_REPORT.md` for the testing scope and verification details.

These are the latest recorded results, not a claim that the tests were rerun during every deployment.

### 12.2 Production Deployment Checks

The following deployment checks have been recorded:

| Check                                                      | Result                                 |
| ---------------------------------------------------------- | -------------------------------------- |
| EC2 application deployment                                 | Verified                               |
| Nginx frontend serving                                     | Verified                               |
| Frontend build deployed                                    | Verified                               |
| Local and deployed frontend `index.html` SHA256 comparison | Matched during deployment verification |
| Backend health endpoint                                    | Successful                             |
| Backend database readiness endpoint                        | Successful                             |
| MongoDB Atlas connection                                   | Verified                               |
| Production media provider                                  | Local                                  |
| Production login page access                               | Verified                               |
| Production registration page access                        | Verified                               |
| Domain-based HTTP access                                   | Verified                               |

### 12.3 Backend Health Endpoints

The backend provides two health endpoints.

**Liveness:**

```bash
curl -i http://localhost:5000/api/health
```

This checks whether the backend process is responding.

**Database readiness:**

```bash
curl -i http://localhost:5000/api/health/ready
```

This checks whether the backend can communicate with MongoDB.

When the application is available through Nginx, the endpoints can also be checked through the deployed domain:

```bash
curl -i http://wallpalette.duckdns.org/api/health
curl -i http://wallpalette.duckdns.org/api/health/ready
```

### 12.4 Authentication Verification

The following should be checked during a production verification pass:

1. Open the application.
2. Register a normal user if registration is enabled.
3. Log in using valid credentials.
4. Confirm that the User Dashboard loads.
5. Confirm that normal users cannot access Admin APIs.
6. Log in with an approved Admin account.
7. Confirm that the Admin Dashboard loads.
8. Verify logout invalidates the previous authentication session.

Production login and registration pages have been accessed successfully. A complete live end-to-end workflow should be tested separately before final handover.

### 12.5 Image and Design Verification

The following workflow should be checked using a non-destructive test project:

1. Upload a supported JPG or PNG image.
2. Confirm ownership declaration.
3. Confirm the project is created.
4. Select wall regions using Brush or Polygon.
5. Apply a colour or pattern.
6. Review the preview.
7. Save a design.
8. Reopen the saved design.
9. Download the design image.

### 12.6 Private Media Verification

Test access with:

- The project owner.
- A different normal user.
- An Admin.
- An unauthenticated browser/session.

Expected behavior:

| User                    | Expected Access |
| ----------------------- | --------------- |
| Project owner           | Allowed         |
| Different normal user   | Denied          |
| Admin                   | Allowed         |
| Unauthenticated visitor | Denied          |

### 12.7 Media Persistence Verification

After confirming the configured media directory:

1. Upload a test room image.
2. Save a design.
3. Confirm the media files exist under the configured storage root.
4. Restart the backend using the approved service procedure.
5. Confirm the project and media remain accessible.
6. Test EC2 restart persistence separately if required.

Do not remove production media during testing without an approved cleanup procedure.

---

## 13. Updating an Existing Deployment

### 13.1 Pre-Deployment Checks

Before updating production:

- Review the latest Git changes.
- Confirm the current deployed commit.
- Confirm environment configuration is available.
- Confirm MongoDB connectivity.
- Confirm media storage availability.
- Review any database or schema changes.
- Plan an approved maintenance window if necessary.

### 13.2 Update the Repository

From the existing application directory:

```bash
cd ~/Smart-Wall-Paint-Visualizer
git status --short
git pull --ff-only
```

Do not overwrite local production environment files.

### 13.3 Install Dependencies

```bash
npm run install:all
```

### 13.4 Run Tests

```bash
npm run test:backend
npm run test:frontend
```

### 13.5 Build the Frontend

```bash
npm run build:frontend
```

### 13.6 Validate Git Changes

```bash
git diff --check
```

Do not proceed with deployment if:

- Dependency installation fails.
- Tests fail.
- Frontend build fails.
- MongoDB readiness fails.
- Media storage initialization fails.
- Required production environment variables are missing.

### 13.7 Deploy and Restart

After successful checks, update the deployed frontend static files and restart the backend only when the backend code or configuration requires it.

The exact Nginx static root and service configuration must be confirmed on the server.

For the existing backend service:

```bash
sudo systemctl restart wallpalette
sudo systemctl status wallpalette --no-pager
```

This command applies only when the existing service has been confirmed and the restart is approved.

### 13.8 Verify After Deployment

After deployment:

1. Check backend service status.
2. Check application logs.
3. Check `/api/health`.
4. Check `/api/health/ready`.
5. Open the deployed frontend.
6. Verify login and registration.
7. Verify the affected application workflow.
8. Confirm media access remains functional.

---

## 14. Rollback and Recovery

### 14.1 Code Rollback

Before deployment, record the currently deployed commit.

Inspect Git history:

```bash
git --no-pager log -5 --oneline
```

A rollback target must be a verified commit from the repository.

Example workflow:

```bash
git status --short
git checkout --detach <verified-target-commit>
npm run install:all
npm run build:frontend
```

Do not use destructive hard resets or force resets without explicit approval.

After code rollback:

1. Review environment configuration.
2. Confirm MongoDB compatibility.
3. Confirm media paths.
4. Rebuild the frontend.
5. Restart the backend if required.
6. Verify health endpoints.
7. Test a basic application workflow.

### 14.2 Database Recovery

MongoDB Atlas backup and restore procedures must be configured and verified separately.

Do not:

- Drop the production database.
- Delete collections.
- Reset production data.
- Run unapproved seed operations.
- Manually alter production media records.

Use an approved Atlas backup and restore procedure.

### 14.3 Media Recovery

Media recovery depends on the configured persistent storage and any separately maintained backup.

The repository does not prove:

- That an EC2 snapshot exists.
- That media backups are scheduled.
- That media can be restored.
- That media survives instance replacement.

Verify these procedures before treating production media as recoverable.

---

## 15. Security Checklist

| Area                   | Requirement                                                                |
| ---------------------- | -------------------------------------------------------------------------- |
| Environment secrets    | Keep MongoDB, JWT, Cloudinary, and seed credentials outside source control |
| MongoDB network access | Restrict access using approved Atlas network rules                         |
| Database user          | Use least-privilege permissions                                            |
| EC2 security group     | Expose only required ports                                                 |
| JWT                    | Use a strong unique production secret                                      |
| Authentication cookie  | Verify production secure-cookie configuration                              |
| CSRF                   | Keep frontend origin and CSRF configuration aligned                        |
| HTTPS                  | Configure and verify SSL before claiming secure HTTPS deployment           |
| Private media          | Keep room/design media owner/Admin protected                               |
| Persistent storage     | Use an absolute writable media path                                        |
| Transactions           | Use a transaction-capable MongoDB topology where required                  |
| Logs                   | Do not expose credentials or sensitive data                                |
| Backups                | Verify database and media backup procedures                                |
| Git                    | Never commit `.env`, private keys, or tokens                               |

---

## 16. Known Deployment Limitations and Pending Verification

| Item                              | Status                                     |
| --------------------------------- | ------------------------------------------ |
| Exact Node.js/npm versions on EC2 | Not documented in repository               |
| EC2 instance type                 | t3.micro reported                          |
| Amazon Linux 2023                 | Owner-reported                             |
| systemd unit file                 | Not available in repository                |
| Nginx configuration               | Not available in repository                |
| DuckDNS update mechanism          | Not available in repository                |
| HTTP domain access                | Verified                                   |
| HTTPS certificate                 | Pending                                    |
| HTTP-to-HTTPS redirect            | Pending                                    |
| Persistent media restart behavior | Pending                                    |
| EC2 instance replacement recovery | Not verified                               |
| Atlas backup/restore procedure    | Not verified                               |
| Atlas transaction capability      | Verify against production cluster topology |
| Media backup procedure            | Not verified                               |
| Complete live end-to-end workflow | Requires final verification                |
| Performance benchmark             | Not available                              |
| Complete browser viewport matrix  | Not available                              |

### Operational Limitations

- The current production media provider is local storage.
- Cloudinary is optional for public catalogue pattern media.
- New room/design uploads do not require Cloudinary.
- Local media storage is not replicated automatically by the application.
- Nginx and systemd configuration are maintained outside the repository.
- HTTPS/SSL must be configured and verified separately.
- Database and media backup procedures require separate operational setup.
- A t3.micro instance may have resource limitations under higher traffic; no formal load benchmark is available.

---

## 17. Deployment Handover Checklist

### Infrastructure

- [ ] Confirm EC2 instance and operating system.
- [ ] Confirm Node.js, npm, Git, and Nginx versions.
- [ ] Confirm the `wallpalette` systemd service.
- [ ] Confirm security group and firewall rules.
- [ ] Confirm the deployed Git commit.

### Database

- [ ] Confirm MongoDB Atlas cluster.
- [ ] Confirm application database user and permissions.
- [ ] Confirm Atlas network access.
- [ ] Verify database readiness.
- [ ] Confirm transaction support.
- [ ] Verify backup and recovery procedures.

### Application

- [ ] Confirm production environment variables.
- [ ] Confirm JWT secret configuration.
- [ ] Confirm frontend origin and CSRF configuration.
- [ ] Install dependencies.
- [ ] Run backend tests.
- [ ] Run frontend tests.
- [ ] Build frontend.
- [ ] Validate Git changes.

### Media

- [ ] Confirm absolute `MEDIA_STORAGE_PATH`.
- [ ] Confirm directory permissions.
- [ ] Confirm room/design upload functionality.
- [ ] Verify owner/Admin authorization.
- [ ] Verify media persistence after backend restart.
- [ ] Verify media backup and recovery procedure.

### Domain and Network

- [ ] Confirm DuckDNS resolves to the expected EC2 IP.
- [ ] Confirm HTTP domain access.
- [ ] Configure HTTPS/SSL if required.
- [ ] Verify certificate validity.
- [ ] Verify HTTP-to-HTTPS redirection if HTTPS is enabled.
- [ ] Verify renewal procedure.

### Final Application Verification

- [ ] Verify User login and registration.
- [ ] Verify Admin login.
- [ ] Verify role-based authorization.
- [ ] Verify room image upload.
- [ ] Verify Brush and Polygon selection.
- [ ] Verify colour and pattern application.
- [ ] Verify before/after preview.
- [ ] Verify saved designs.
- [ ] Verify image download.
- [ ] Verify Admin management pages.
- [ ] Record the final deployment status.

---

**WallPalette**
_Visualize Your Space. Choose Your Shade._
