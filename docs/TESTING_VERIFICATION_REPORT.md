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
