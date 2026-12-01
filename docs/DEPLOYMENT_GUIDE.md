# WallPalette — Deployment Guide

**Project:** WallPalette — Smart Wall Paint Visualizer  
**Phase:** 1  
**Stack:** MERN (MongoDB, Express.js, React.js with Vite, Node.js)

Status labels used in this guide:

| Label | Meaning |
|---|---|
| Verified | Confirmed from repository source or owner-verified MongoDB inventory |
| Owner-reported | Reported by the project owner, but not proven active or reproducible from this repository |
| Pending | Requires operator or server verification |
| Not available in repository | Infrastructure configuration or secret values are not included in the repository |

---

## 1. Deployment Overview

### Architecture

| Component | Purpose | Status |
|---|---|---|
| React/Vite frontend | Browser UI and static build | Verified |
| Node.js/Express backend | REST API, authentication, uploads, authorization | Verified |
| MongoDB/Mongoose | Application database | Verified |
| MongoDB Atlas | Production database reported by the project owner | Owner-reported |
| AWS EC2 t3.micro | Reported application host | Owner-reported |
| Amazon Linux 2023 | Reported operating system | Owner-reported |
| Nginx | Reported static frontend serving and `/api` proxy | Owner-reported / configuration not available |
| systemd `wallpalette` | Reported backend process manager | Owner-reported / unit file not available |
| DuckDNS `wallpalette.duckdns.org` | Reported free dynamic DNS name | Owner-reported |
| Local `MEDIA_STORAGE_PATH` | Private room/design media storage | Verified requirement |
| Cloudinary | Optional public catalogue pattern media | Verified as optional; not required for private room/design uploads |

### Local development versus production

**Local development**

- Frontend default: `http://localhost:5173`
- Backend default: `http://localhost:5000`
- MongoDB default: `mongodb://127.0.0.1:27017/wallpalette`
- Local fallback media directory: `backend/uploads`
- Vite proxies `/api` and `/uploads` to the backend in `frontend/vite.config.js`.

**Production**

- `NODE_ENV=production`
- `MONGODB_URI` is mandatory.
- `JWT_SECRET` is mandatory.
- `MEDIA_STORAGE_PATH` is mandatory and must be an absolute persistent local path.
- `FRONTEND_URL` should match the deployed frontend origin.
- The production frontend is built and served as static files.
- The backend is expected to run behind Nginx or another reverse proxy.

Production EC2, Nginx, systemd, DNS, and SSL state must be confirmed on the server; source files alone do not prove them.

---

## 2. Production Prerequisites

### AWS EC2 requirements

| Requirement | Status | Notes |
|---|---|---|
| EC2 Linux host | Owner-reported | t3.micro was previously reported |
| Amazon Linux 2023 | Owner-reported | Package and service commands must be verified on the actual host |
| SSH access | Pending | Use an approved key and existing administrator access |
| Security group/network policy | Pending | Only required application ports should be exposed |
| Persistent media location | Pending | `MEDIA_STORAGE_PATH` must point to persistent storage |

Do not expose MongoDB or unnecessary ports to the public internet.

### Node.js/npm requirements

The repository does not declare an exact Node.js or npm version. Do not assume a version is installed or compatible until it is verified on the server.

Before deployment, run:

```bash
# EC2 — inspect the existing runtime
node --version
npm --version
```

The backend and frontend package manifests provide dependencies but do not contain an engine-version declaration.

### MongoDB Atlas

MongoDB Atlas is reported as the production database. The database deployment, cluster topology, network access, and transaction capability were not verified through repository files.

### DNS and network

| Item | Status |
|---|---|
| DuckDNS subdomain `wallpalette.duckdns.org` | Owner-reported |
| DuckDNS update mechanism | Not available in repository / pending |
| Public DNS propagation | Pending |
| EC2 public IP mapping | Pending |
| HTTPS/SSL | HTTPS with Let's Encrypt is owner-reported; live certificate and redirect behavior are not independently verified |

---

## 3. MongoDB Atlas Setup

### Database configuration

Set a production database connection securely:

```text
MONGODB_URI=<MongoDB Atlas connection string>
```

Do not include the real connection string in source control or documentation.

### Network access

**MongoDB Atlas steps**

1. Confirm the Atlas cluster and database to be used.
2. Create a least-privilege database user for the application.
3. Store the generated password only in the protected EC2 environment.
4. Configure Atlas network access according to the operator-approved EC2/NAT/VPN policy.
5. Verify whether the cluster supports the transactions needed by user deletion and password-change flows.
6. Do not expose database credentials or credentials-bearing URIs in shell history, systemd output, Git files, or logs.

MongoDB Atlas transaction support is distinct from the repository's local standalone test database. Standalone MongoDB deletes are intentionally blocked in the application. A transaction-capable deployment is required for the race-safe deletion path.

### Seed administrator

The backend seed implementation is in `backend/utils/seed.js`.

The seed command is:

```powershell
# Local Windows
npm --prefix backend run seed
```

```bash
# EC2 or Git Bash
npm --prefix backend run seed
```

The seed script:

- Creates an Admin account only if the configured email does not already exist.
- Uses `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, and `SEED_ADMIN_PASSWORD`.
- Uses an existing defaults for missing seed variables, including a development fallback password.
- Seeds starter colours if no colours exist.
- Seeds starter patterns if no patterns exist.

For production:

- Set all three seed variables to approved values.
- Do not use or publish the fallback credentials.
- Store the seed password securely.
- Prefer running the seed only during a deliberate setup window.
- The seed script is not a migration and does not update an existing Admin account.
- Do not run it solely to change an existing password or role.

---

## 4. EC2 Server Preparation

### Amazon Linux 2023

The owner-reported operating system is Amazon Linux 2023. The repository does not contain a server provisioning script or package manifest.

### Initial inspection

Run only after approved SSH access:

```bash
# EC2
uname -a
cat /etc/os-release
node --version
npm --version
git --version
nginx -v
systemctl status wallpalette --no-pager
```

`systemctl status wallpalette` is valid only if that service actually exists on the server. The unit file is not in this repository.

### Package installation

Package installation is **Pending / server-managed**. The repository does not prove which packages or package-manager version are installed.

Before installation:

1. Confirm the approved Node.js installation method.
2. Confirm Git is available.
3. Confirm Nginx is available if Nginx is the production static/reverse proxy.
4. Do not install an unapproved Node.js major version without compatibility verification.

For package discovery on Amazon Linux 2023:

```bash
# EC2 — package discovery only
sudo dnf list git
sudo dnf list nginx
sudo dnf list nodejs
```

Do not copy an npm or Node.js installation command into automation until the server owner verifies the approved runtime method.

### Project setup

Use the approved checkout location only; the repository does not declare or verify an EC2 directory path.

Example workflow from an already-authenticated deployment account:

```bash
# EC2
cd /approved/application/path
git pull --ff-only
npm run install:all
```

For a new checkout, use the approved repository URL instead of an invented URL. Do not add a database credential or environment secret to the checkout.

No deployment script, Dockerfile, or repository-managed systemd/Nginx configuration is available.

---

## 5. Environment Configuration

### Backend variables

| Variable | Requirement | Verification |
|---|---|---|
| `NODE_ENV` | Set `production` | Verified source behavior |
| `PORT` | Optional; defaults to `5000` | Verified source default |
| `MONGODB_URI` | Required | Verified startup requirement |
| `JWT_SECRET` | Required | Verified startup requirement |
| `JWT_EXPIRES_IN` | Optional; defaults to `7d` | Verified source default |
| `FRONTEND_URL` | Recommended in production | Verified CORS/CSRF behavior |
| `CLOUDINARY_CLOUD_NAME` | Optional | Verified public catalogue configuration |
| `CLOUDINARY_API_KEY` | Optional | Verified public catalogue configuration |
| `CLOUDINARY_API_SECRET` | Optional | Verified public catalogue configuration |
| `MEDIA_STORAGE_PATH` | Required in production | Verified absolute-path startup requirement |
| `SEED_ADMIN_NAME` | Optional | Verified seed implementation |
| `SEED_ADMIN_EMAIL` | Required to run the seed script | Seed fails before database access if missing |
| `SEED_ADMIN_PASSWORD` | Required to run the seed script | Seed fails before database access if missing |

Production example structure:

```dotenv
NODE_ENV=production
PORT=5000
MONGODB_URI=<Atlas URI>
JWT_SECRET=<strong secret>
JWT_EXPIRES_IN=7d
FRONTEND_URL=<deployed frontend origin>
MEDIA_STORAGE_PATH=/approved/persistent/absolute/path

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

SEED_ADMIN_NAME=
SEED_ADMIN_EMAIL=
SEED_ADMIN_PASSWORD=
```

Never place real secrets in this guide or source control.

### JWT and CSRF

- Use a strong, unique `JWT_SECRET`.
- Keep the production frontend origin in `FRONTEND_URL`.
- The backend sets the authentication cookie as secure and `SameSite=None` in production.
- The backend also uses a readable double-submit CSRF cookie and `X-CSRF-Token` header for state-changing requests.
- Frontend Nginx origin and backend CORS/CSRF configuration must match.

### Media storage

Set `MEDIA_STORAGE_PATH` to an absolute path on approved persistent storage.

For example only:

```text
/var/lib/wallpalette/uploads
```

This example is documentation; it is not a verified EC2 path.

The backend creates `rooms`, `designs`, and `patterns` subdirectories and performs a write/delete probe before listening.

### Frontend variables

`frontend/.env.example` contains:

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api
```

For production, set a deployment-approved API base if the frontend is not using the same-origin `/api` approach.

Vite variables are included in browser-visible frontend assets. Never store MongoDB credentials, JWT secrets, Cloudinary API secrets, DuckDNS tokens, or private keys in `VITE_*` variables.

---

## 6. Application Installation and Build

### Install dependencies

From the repository root:

```bash
# EC2 or local
npm run install:all
```

This executes:

```text
npm --prefix backend install
npm --prefix frontend install
```

### Build the frontend

```bash
# EC2 or local
npm run build:frontend
```

This runs `npm --prefix frontend run build`, producing the Vite production files in `frontend/dist`.

Do not deploy or configure the static directory until the build succeeds and Nginx is reviewed.

### Start the backend

Direct repository-verified start command:

```bash
# EC2 or local
npm --prefix backend start
```

The package script executes `node server.js`.

Production process management through `systemd` is server-managed and not version-controlled by this repository.

The server does not start listening until:

- Media storage initialization succeeds.
- MongoDB connects.
- Default system configurations are ensured.

---

## 7. Backend Service Management

### systemd service

| Item | Status |
|---|---|
| Service name `wallpalette` | Owner-reported |
| Unit file location/content | Not available in repository |
| Working directory | Pending server verification |
| Environment file | Pending server verification |
| User/group | Pending server verification |
| Restart policy | Pending server verification |
| Auto-start configuration | Pending server verification |

Do not create or claim that a unit file exists in this repository.

The operator may inspect the service safely:

```bash
# EC2 — inspection only
sudo systemctl status wallpalette --no-pager
sudo systemctl is-enabled wallpalette
journalctl -u wallpalette --no-pager -n 100
```

Restart is an operational action and should occur only after:

1. Configuration review.
2. Successful dependency installation.
3. Successful frontend build.
4. Successful backend startup validation.
5. Explicit operator approval.

No repository script safely replaces server-specific systemd configuration.

---

## 8. Nginx Configuration

### Verified application behavior

The repository expects Nginx or another reverse proxy to:

- Serve the contents of `frontend/dist`.
- Forward `/api` requests to the backend.
- Proxy `/uploads` requests to the backend so private media authorization remains enforced.

The exact Nginx configuration is **not available in the repository**.

Do not assume any of the following are active:

- HTTPS
- Static cache rules
- API proxy path
- Upload proxy path
- Security headers beyond application/host configuration
- Client upload limits
- DNS or certificate configuration

### Safe server inspection

```bash
# EC2 — inspection/syntax verification
sudo nginx -T
sudo nginx -t
sudo systemctl status nginx --no-pager
```

Do not modify an active Nginx configuration unless the deployment operator provides a separate approved change procedure.

---

## 9. Domain and DNS

### DuckDNS

The owner-reported domain is:

```text
wallpalette.duckdns.org
```

The DuckDNS token, updater script, cron/systemd configuration, and update schedule are not in the repository. They must not be recreated or claimed from source code.

### Verification steps

From an EC2 or administrator workstation:

```bash
# DNS/local network verification
nslookup wallpalette.duckdns.org
curl -I http://wallpalette.duckdns.org
```

DNS propagation, public-IP mapping, and HTTP reachability must be verified separately.

The private DuckDNS token must never be documented or committed.

---

## 10. HTTPS and SSL

### Current reported state

The project owner reports that the application uses HTTPS with Let's Encrypt at `https://wallpalette.duckdns.org`. This review could not independently verify the live DNS, certificate, or redirect behavior because the available public fetch was blocked. Nginx and certificate configuration are not included in the repository.

| Item | Status |
|---|---|
| HTTPS/Let's Encrypt | Owner-reported; not independently verified |
| Nginx and certificate configuration | Not available in repository |
| Browser certificate and hostname | Not independently verified |
| HTTP-to-HTTPS redirect | Not independently verified |

### Verification checks

1. Confirm the public DNS record resolves to the expected EC2 address.
2. Inspect the active Nginx and certificate configuration on the host without exposing private-key material.
3. Check the HTTPS certificate, hostname, and validity in a browser or with an approved TLS inspection tool.
4. Confirm HTTP requests redirect to the HTTPS origin.

No certificate-management or renewal configuration is available in this repository; verify it directly with the server operator.

---

## 11. Persistent Media Storage

### Storage configuration

Production room and generated-design media require a writable absolute `MEDIA_STORAGE_PATH`.

At startup:

- Missing directories are created.
- A temporary write probe is created and deleted.
- Startup fails clearly if the path is invalid or unwritable.
- The application does not silently fall back to temporary storage in production.

The code can verify directory access, but it cannot prove persistent physical storage.

### Directory permissions

The operator must verify:

```bash
# EC2 — server-specific path after approved configuration
namei -l /approved/persistent/absolute/path
sudo -u <approved-service-user> test -w /approved/persistent/absolute/path
```

Replace `<approved-service-user>` and the path with server-verified values. Do not assume the Node process user or path.

### Media privacy

The backend:

- Requires authentication for `/uploads/rooms` and `/uploads/designs`.
- Matches room URLs to `originalImagePublicId`.
- Matches saved-design URLs to `savedDesigns[].finalImagePublicId`.
- Allows access only for the project owner or an Admin.
- Sets `Cache-Control: private, no-store`.

The `/uploads/patterns` route is public catalogue content.

No Cloudinary migration is required for the currently inventoried database if no Cloudinary room/design references exist. If future imports introduce Cloudinary private-media URLs, backend proxying/migration must be reviewed.

### Persistence and backups

| Check | Status |
|---|---|
| Directory exists | Pending server verification |
| Directory writable by service | Pending server verification |
| Directory survives host restart | Pending server verification |
| Directory survives instance replacement | Pending server verification |
| Media backup exists | Not verified |
| Media restore procedure exists | Not verified |

Do not claim a backup exists without separate operator evidence.

---

## 12. Deployment Verification

### Already performed or reported

| Check | Status |
|---|---|
| Frontend automated tests previously reported 8/8 | Previously reported; rerun before final submission |
| Backend automated tests previously reported 46/46 | Previously reported; rerun before final submission |
| Production frontend build previously reported | Previously reported; rerun before final submission |
| Database readiness in isolated local test environment | Previously reported |
| Manual browser workflow results | Reported in project testing documentation; pending final rerun |
| MongoDB Atlas 7-project inventory found no Cloudinary room/design references | Verified during the owner's Atlas inventory |

These records are not a substitute for final deployment verification.

### Frontend URL

```bash
# EC2 or administrator workstation
curl -I https://wallpalette.duckdns.org/

# Separately verify that HTTP redirects to HTTPS
curl -I http://wallpalette.duckdns.org/
```

These commands are verification examples only; they were not run as part of this repository task.

### Backend liveness

```bash
curl -sS http://localhost:5000/api/health
curl -sS http://localhost:5000/api/health/ready
```

If the API is behind Nginx:

```bash
curl -sS https://wallpalette.duckdns.org/api/health
curl -sS https://wallpalette.duckdns.org/api/health/ready
```

The HTTPS origin is owner-reported; confirm the live certificate and proxy behavior before relying on these checks.

`/api/health` proves process liveness. `/api/health/ready` requires MongoDB connectivity and a database ping.

### Authentication and roles

Pending browser/API verification:

1. Register or log in as a normal user.
2. Confirm normal-user dashboard access.
3. Confirm normal users cannot access `/api/admin/*`.
4. Log in as an approved Admin.
5. Confirm Admin dashboard and admin routes.
6. Test logout invalidates the old authentication cookie.

Do not use destructive account deletion during a final verification pass.

### Image and saved-design checks

Pending browser/API verification:

1. Upload a small valid JPG/PNG with ownership confirmation.
2. Confirm the project stores a local media public ID.
3. Confirm owner access to the room/design media.
4. Confirm another user receives 403.
5. Confirm an Admin receives access.
6. Save a design and reopen it.
7. Download a design.

### Media persistence check

Use a non-destructive test project if the environment permits.

1. Record the configured `MEDIA_STORAGE_PATH`.
2. Upload and save a design.
3. Confirm files exist below the configured root.
4. Restart the backend using the approved service procedure.
5. Confirm the project and media remain available.
6. Remove test media only through an approved cleanup process.

No migration or production database cleanup was performed for this guide.

---

## 13. Updating an Existing Deployment

### Safe update workflow

Do this only after code review and on an approved maintenance window:

```bash
# EC2
cd /approved/application/path
git status --short
git pull --ff-only
npm run install:all
npm run build:frontend
npm run test:backend
npm run test:frontend
git diff --check
```

The test and build commands are repository-verified scripts, but they must be run before deployment and can report new failures.

Do not continue with service changes if:

- Dependency installation fails.
- Tests fail.
- Frontend build fails.
- Configuration files are missing.
- `MEDIA_STORAGE_PATH` is not writable.
- MongoDB readiness fails.

### Restart

Restart only after successful build and service review:

```bash
# EC2 — use only if the existing wallpalette service is confirmed
sudo systemctl restart wallpalette
sudo systemctl status wallpalette --no-pager
journalctl -u wallpalette --no-pager -n 100
```

Reload Nginx only if Nginx configuration was changed and passed syntax validation:

```bash
# EC2 — server-managed action
sudo nginx -t
sudo systemctl reload nginx
```

These are operational actions, not repository-executed commands.

---

## 14. Rollback and Recovery

### Code rollback

Before changes, record the deployed commit or tag. Rollback must use approved Git history:

```bash
# EC2 — after confirming the target commit
git --no-pager status --short
git --no-pager log -5 --oneline
git checkout --detach <verified-target-commit>
npm run install:all
npm run build:frontend
```

Do not use a destructive hard-reset or force-reset procedure without explicit approval.

After restoring code:

1. Review environment configuration.
2. Confirm MongoDB compatibility.
3. Confirm media paths and assets.
4. Start/restart the backend using the approved service procedure.
5. Verify health endpoints and a small read-only browser flow.

### Database recovery

Atlas backup and restore procedures are not verified in this repository.

Do not:

- Drop a database.
- Delete collections.
- Run a destructive reset.
- Import unapproved seed data.
- Update production media records manually.

Use only an operator-approved Atlas backup/restore process and preserve the current database connection and media data.

### Media recovery

Media recovery depends on a verified persistent mount or external provider backup.

The repository cannot confirm:

- EC2 disk persistence
- Snapshot existence
- Media backup schedule
- Restore procedure

Preserve existing files until the approved backup and restore method is verified.

---

## 15. Security Checklist

| Area | Check |
|---|---|
| Environment secrets | JWT, MongoDB, Cloudinary, seed credentials, and DuckDNS token are stored outside source control |
| MongoDB network access | Atlas network access and database users follow least-privilege/operator policy |
| Firewall/security group | SSH and required web ports are limited; database ports are not public |
| JWT | Strong unique production secret and secure cookie behavior |
| CSRF | Frontend CSRF cookie/header and production origin are aligned |
| HTTPS | Verify the owner-reported HTTPS certificate and HTTP-to-HTTPS redirect on the live host |
| Private media | Room/design routes remain authenticated and owner/Admin-gated |
| Persistent storage | `MEDIA_STORAGE_PATH` is absolute and writable by the backend service |
| Password updates | Transaction-capable MongoDB used for atomic password/session invalidation |
| User deletion | Reference checks and transaction-safe topology verified |
| Logs | Logs do not expose credentials or private media URLs |
| Monitoring | Systemd, Nginx, application, and MongoDB health methods verified by operator |

---

## 16. Known Deployment Limitations and Pending Verification

| Limitation | Status |
|---|---|
| Exact Node.js/npm versions on EC2 | Not available in repository |
| EC2 systemd unit content | Not available in repository |
| Nginx server configuration | Not available in repository |
| HTTPS/Let's Encrypt certificate and redirect state | Owner-reported; not independently verified in this review |
| DuckDNS update token/configuration | Not available in repository |
| Persistent media mount/restart behavior | Pending server verification |
| Atlas backup/restore procedure | Not verified |
| Atlas cluster transaction support | Pending production topology verification |
| EC2 t3.micro live resource adequacy | Owner-reported; no benchmark |
| Nginx upload/proxy limits | Pending server verification |
| Cloudinary private media migration | No migration required for the currently inventoried database; future references require review |
| Standalone MongoDB deletion/password transaction behavior | Standalone-only limitation, not an Atlas-specific limitation after transaction support is confirmed |

The project owner reports HTTPS/Let's Encrypt, but the live certificate, redirect, and Nginx behavior could not be independently verified in this review.

---

## 17. Deployment Handover Checklist

- [ ] Confirm EC2 host, OS, Node.js/npm, Git, Nginx, and systemd service.
- [ ] Confirm MongoDB Atlas cluster, database user, and network access.
- [ ] Confirm MongoDB topology supports transactions if user deletion and password/session atomicity are required.
- [ ] Set production environment variables outside source control.
- [ ] Set an absolute persistent `MEDIA_STORAGE_PATH`.
- [ ] Verify media directory permissions and restart persistence.
- [ ] Verify Cloudinary values only if public catalogue media requires Cloudinary.
- [ ] Confirm Vite API origin/base configuration.
- [ ] Build the frontend only after dependency/test review.
- [ ] Confirm Nginx static root and `/api` and `/uploads` proxy behavior.
- [ ] Inspect systemd service status and logs.
- [ ] Verify `/api/health` and `/api/health/ready`.
- [ ] Verify normal and Admin login behavior.
- [ ] Verify private room/design media for owner, non-owner, and Admin.
- [ ] Verify upload, save, reopen, and download workflows.
- [ ] Verify DNS state and public IP mapping.
- [ ] Verify the HTTPS certificate, HTTP-to-HTTPS redirect, and certificate renewal process on the live host.
- [ ] Confirm Atlas backup/restore and media recovery procedures.
- [ ] Record the deployed Git commit and approved rollback target.
- [ ] Do not perform destructive database or media cleanup.
