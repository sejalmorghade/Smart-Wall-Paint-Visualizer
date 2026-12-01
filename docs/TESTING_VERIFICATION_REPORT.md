# WallPalette — Testing & Verification Report

**Project:** Smart Wall Paint Visualizer (WallPalette)
**Version:** Phase 1
**Testing and Verification Date:** 1 December 2026
**Technology Stack:** MERN (MongoDB, Express.js, React.js + Vite, Node.js)

---

## 1. Testing Overview

Testing and verification were performed to evaluate the functionality, reliability, and deployment readiness of the WallPalette Phase 1 web application.

Testing activities included:

- Backend automated testing.
- Frontend automated testing.
- Frontend production build verification.
- Manual browser-based functional testing.
- Production deployment and service verification.
- MongoDB Atlas connectivity and readiness verification.

## 2. Automated Testing Results


| Test Area                 | Result                 | Status |
| --------------------------- | ------------------------ | -------- |
| Backend automated tests   | 51/51 passed           | Passed |
| Frontend automated tests  | 8/8 passed             | Passed |
| Frontend production build | Completed successfully | Passed |
| Git diff whitespace check | No errors reported     | Passed |

**Testing Notes:**

- Backend tests were executed after the latest seed implementation and related test updates.
- Frontend tests passed with 8/8 successful tests.
- The Vite production build completed successfully.
- `git diff --check` completed without whitespace errors.
- These results represent the latest recorded verification; test results should be rerun if further application code changes are made.

## 3. Manual Functional Testing

Manual functional testing was performed in the local development environment using Google Chrome.

### 3.1 User Module


| Test Case                    | Observed Result                            | Status |
| ------------------------------ | -------------------------------------------- | -------- |
| User Registration            | Registration successful                    | Passed |
| User Login                   | Login successful                           | Passed |
| User Dashboard               | Loaded without errors or blank sections    | Passed |
| Room Image Upload            | Upload successful                          | Passed |
| Image Ownership Confirmation | Confirmation checkbox displayed and worked | Passed |
| Wall Selection               | Manual wall selection successful           | Passed |
| Colour Application           | Colours applied correctly                  | Passed |
| Pattern Application          | Patterns applied correctly                 | Passed |
| Finish and Opacity           | Adjustments applied correctly              | Passed |
| Before/After Preview         | Worked correctly                           | Passed |
| Save Design                  | Save successful                            | Passed |
| Download Design              | Download successful                        | Passed |
| Saved Designs                | Saved design appeared correctly            | Passed |
| Reopen Saved Design          | Reopened correctly                         | Passed |
| User Feedback                | Success message displayed                  | Passed |

### 3.2 Admin Module


| Test Case                      | Observed Result                                        | Status |
| -------------------------------- | -------------------------------------------------------- | -------- |
| Admin Login                    | Successful                                             | Passed |
| Admin Dashboard                | Loaded without errors                                  | Passed |
| KPI Cards                      | All four displayed data correctly                      | Passed |
| User Management Listing        | User records displayed                                 | Passed |
| User Details                   | Details displayed correctly                            | Passed |
| Edit User Form                 | Existing details pre-filled correctly                  | Passed |
| User Feedback Management       | Ratings, comments, user details and timestamps visible | Passed |
| Admin Navigation               | Individually tested successfully                       | Passed |
| Other Admin Pages and Controls | Individually tested successfully                       | Passed |

**Note:** Admin pages and controls were individually checked by the project owner. No destructive user or database operations were performed during this verification.

## 4. Testing Environment


| Component          | Environment             |
| -------------------- | ------------------------- |
| Operating System   | Windows                 |
| Browser            | Google Chrome           |
| Frontend           | React.js with Vite      |
| Backend            | Node.js and Express.js  |
| Database           | MongoDB Atlas           |
| Local Frontend URL | `http://localhost:5173` |
| Local Backend URL  | `http://localhost:5000` |

## 5. Production Deployment Verification

The application was deployed to an AWS EC2 instance and configured with Nginx as the frontend web server and reverse proxy for backend API requests.

**Production URL:** https://wallpalette.duckdns.org


| Verification                   | Observed Result                                             | Status |
| -------------------------------- | ------------------------------------------------------------- | -------- |
| Production website access      | Website opened successfully                                 | Passed |
| Frontend deployment            | Latest production build copied to Nginx web directory       | Passed |
| Frontend build integrity       | Local build and deployed `index.html` SHA256 hashes matched | Passed |
| Backend health endpoint        | `/api/health` returned successful response                  | Passed |
| Backend and database readiness | `/api/health/ready` confirmed database connectivity         | Passed |
| MongoDB Atlas connection       | Database reported as connected                              | Passed |
| Media provider status          | Local media provider reported by production health endpoint | Passed |
| Production login page          | Opened successfully                                         | Passed |
| Production registration page   | Opened successfully                                         | Passed |

**Production Health Verification:**

- API health status: `ok`
- Database readiness status: `ready`
- Database connection: `connected`
- Media provider: `local`

The production frontend deployment and backend/database health checks were verified after the latest repository update.

**Verification Scope:** Production login and registration pages were checked for accessibility. The complete set of user and admin workflows was manually tested in the local development environment; this report does not claim that every workflow was independently retested on the live deployment.

## 6. Pending Verification

The following checks remain outside the completed verification scope:

- Tablet viewport and responsive layout verification.
- Media persistence after an EC2 server restart.
- MongoDB Atlas backup and recovery testing.
- Complete end-to-end retesting of all user and admin workflows on the live production URL.

These checks are not reported as completed.

## 7. Conclusion

The recorded automated testing results indicate that the backend and frontend test suites passed successfully. The frontend production build also completed without errors.

Manual browser testing verified the major Phase 1 user and admin workflows, including registration, login, room image upload, manual wall selection, colour and pattern application, preview, saving, downloading, feedback, and administration features.

Production deployment was completed and verified through website accessibility checks, frontend deployment integrity, backend health checks, and MongoDB Atlas readiness verification.

Some additional checks, including tablet responsiveness, media persistence after server restart, and database backup/recovery, remain pending.

**Report Status:** Local functional testing completed; automated tests passed; production deployment and service verification completed; additional verification items pendin

# WallPalette — Testing & Verification Report

**Project:** Smart Wall Paint Visualizer (WallPalette)
**Version:** Phase 1
**Testing Date:** 1 December 2026
**Technology Stack:** MERN (MongoDB, Express.js, React.js + Vite, Node.js)

---

## 1. Testing Overview

Testing was performed to verify the functionality, reliability, and usability of the WallPalette Phase 1 web application.

Testing activities included:

- Backend automated testing
- Frontend automated testing
- Production frontend build verification
- Manual browser-based functional testing

## 2. Automated Testing Results


| Test Area                 | Reported Result        | Status |
| --------------------------- | ------------------------ | -------- |
| Backend automated tests   | 46/46 passed           | Passed |
| Frontend automated tests  | 8/8 passed             | Passed |
| Frontend production build | Completed successfully | Passed |
| Git diff whitespace check | No errors reported     | Passed |

**Note:** These are previously reported local test results. They must be rerun before final submission.

## 3. Manual Functional Testing

### 3.1 User Module


| Test Case                    | Observed Result                         | Status |
| ------------------------------ | ----------------------------------------- | -------- |
| User Registration            | Registration successful                 | Passed |
| User Login                   | Login successful                        | Passed |
| User Dashboard               | Loaded without errors or blank sections | Passed |
| Room Image Upload            | Upload successful                       | Passed |
| Image Ownership Confirmation | Checkbox displayed and worked           | Passed |
| Wall Selection               | Wall selection successful               | Passed |
| Colour Application           | Colours applied correctly               | Passed |
| Pattern Application          | Patterns applied correctly              | Passed |
| Finish and Opacity           | Adjustments applied correctly           | Passed |
| Before/After Preview         | Worked correctly                        | Passed |
| Save Design                  | Save successful                         | Passed |
| Download Design              | Download successful                     | Passed |
| Saved Designs                | Saved design appeared correctly         | Passed |
| Reopen Saved Design          | Reopened correctly                      | Passed |
| User Feedback                | Success message displayed               | Passed |

### 3.2 Admin Module


| Test Case                      | Observed Result                                        | Status |
| -------------------------------- | -------------------------------------------------------- | -------- |
| Admin Login                    | Successful                                             | Passed |
| Admin Dashboard                | Loaded without errors                                  | Passed |
| KPI Cards                      | All four displayed data correctly                      | Passed |
| User Management Listing        | User records displayed                                 | Passed |
| User Details                   | Details displayed correctly                            | Passed |
| Edit User Form                 | Existing details pre-filled correctly                  | Passed |
| User Feedback Management       | Ratings, comments, user details and timestamps visible | Passed |
| Admin Navigation               | Individually tested successfully                       | Passed |
| Other Admin Pages and Controls | Individually tested successfully                       | Passed |

**Note:** Admin pages and controls were individually checked by the project owner. No destructive user or database operations were performed during this verification.

## 4. Testing Environment


| Component          | Environment            |
| -------------------- | ------------------------ |
| Operating System   | Windows                |
| Browser            | Google Chrome          |
| Frontend           | React.js with Vite     |
| Backend            | Node.js and Express.js |
| Database           | MongoDB Atlas          |
| Frontend Local URL | http://localhost:5173  |
| Backend Local URL  | http://localhost:5000  |

## 5. Pending Verification

The following checks still require separate verification:

- Tablet viewport and responsive layout.
- Live production deployment after final code changes.
- Media persistence after server restart.
- Production service and Nginx verification.
- Atlas backup and recovery verification.
- Final automated test rerun after all code changes.

## 6. Conclusion

The reported automated test results and manual browser testing indicate that the major Phase 1 user and admin workflows are functioning correctly in the local development environment.

The core room image upload, wall selection, paint visualization, preview, saving, downloading, feedback, and administration workflows were successfully tested.

Final production verification and pending checks must be completed before final project submission.

**Report Status:** Local functional testing completed; production verification pending.
