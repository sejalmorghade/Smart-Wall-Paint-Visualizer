# WallPalette User Guide

**Project:** WallPalette — Smart Wall Paint Visualizer
**Tagline:** Visualize Your Space. Choose Your Shade.

## 1. Introduction and purpose

WallPalette is a web-based application that helps users preview paint colours and basic patterns on selected areas of their room photographs. It provides tools for manual wall selection, colour and pattern trials, side-by-side comparison, saving designs, and downloading the final painted image.

This guide covers the implemented features available to normal users and administrators.

## 2. System requirements and supported environment

Use WallPalette with a modern desktop or tablet web browser. Google Chrome is the browser used in the documented manual verification.

Recommended capabilities:

- JavaScript enabled
- HTML5 Canvas support
- Cookies enabled
- Support for JPG and PNG image files
- Network access to the WallPalette frontend and backend
- A browser that allows image downloads

The application is built with React.js and Vite on the frontend and Node.js, Express.js, and MongoDB on the backend.

For a local development environment, the documented addresses are:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

The deployed address may be different. Use the URL provided by the application administrator.

## 3. Getting started and opening the application

1. Open a supported browser.
2. Enter the WallPalette frontend address.
3. If you are not logged in, the application opens the Login page or redirects you to it.
4. Log in with an existing account or select the registration option to create a normal user account.
5. Normal users are taken to `/dashboard`.
6. Administrators are taken to `/admin`.

Use Logout from the user or administrator navigation when you finish.

## 4. User registration and login

### 4.1 Register a new account

1. Open the Login page.
2. Select the registration page.
3. Enter your full name.
4. Enter a valid email address.
5. Enter a password.
6. Confirm the password.
7. Submit the registration form.

The password must:

- Contain at least 8 characters
- Contain at least one letter
- Contain at least one number

The password confirmation must match the password. Public registration creates a normal user account; registration does not grant Administrator access.

After successful registration, you are redirected to the Login page.

### 4.2 Log in

1. Enter your registered email address.
2. Enter your password.
3. Select Sign In.

A normal user is redirected to the User Dashboard. An administrator is redirected to the Admin Dashboard.

### 4.3 Log out

Use the Logout control in the user or Admin layout. Logging out closes the active session and clears the authentication cookie.

## 5. User dashboard overview

The User Dashboard contains:

- A welcome heading
- A Start New Visualization button
- Recent saved designs
- A link to view all saved designs
- A list of existing room projects
- Links to edit walls or open a preview
- An optional user satisfaction feedback form

The dashboard only shows data associated with the logged-in account.

## 6. Uploading a room image

Open **Upload** from the user navigation or select **Start New Visualization** from the dashboard.

### 6.1 Supported formats

The upload page accepts JPG and PNG images. Valid file examples include `.jpg`, `.jpeg`, and `.png`.

The upload interface may apply:

- A configured upload size limit
- Maximum image width and height limits

Choose a clear photograph that shows the wall areas you want to visualize.

### 6.2 Upload steps

1. Enter an optional project name.
2. Select **Browse Files**.
3. Choose a JPG or PNG room photograph.
4. Review the selected file and image preview.
5. Select the ownership confirmation checkbox.
6. Select **Continue to Wall Selection**.

The ownership confirmation states that the image is owned by you or that you have permission to use it. The application records this confirmation but does not independently verify image ownership.

Do not upload images that contain sensitive personal information or that you are not authorized to use.

## 7. Selecting walls manually using Brush and Polygon

WallPalette uses manual wall selection. It does not automatically detect walls.

### 7.1 Open the wall-selection workspace

After uploading, the application opens the Wall Selection page. You can also open it from an existing project using **Edit Walls** or from a project card.

### 7.2 Use the Brush tool

1. Select the Brush tool.
2. Adjust the brush size if needed.
3. Draw across the wall area on the canvas.
4. Finish the brush stroke.
5. The new region appears in the wall-region list.

Use **Undo**, **Clear All**, or a region's remove control to correct selections.

### 7.3 Use the Polygon tool

1. Select the Polygon tool.
2. Click around the boundary of the wall area.
3. Create at least three points.
4. Close the polygon at the starting point or use the completed polygon control provided by the workspace.
5. The new region appears in the wall-region list.

### 7.4 Edit multiple regions

You can add several regions and assign different colours or patterns to each region. Use the region list to select an active region.

Before leaving the wall-selection page:

- Select **Save Selection** to keep the current wall regions.
- Select **Choose Paint Colours** to save the selection and continue to the preview page.

For existing projects without an ownership confirmation, the page asks you to confirm ownership or permission before saving changes.

## 8. Applying paint colours

1. Open the preview workspace for a project.
2. Select a wall region.
3. Open the paint colour section.
4. Search or browse the administrator-managed catalogue.
5. Select a colour.
6. Review the painted preview.

Paint selection updates the active region. Multiple regions can use different colours, allowing a dual-tone or multi-region result.

## 9. Applying patterns

1. Open the preview workspace.
2. Select a wall region.
3. Open the Basic Patterns section.
4. Select an active pattern.
5. Review the pattern in the painted preview.

A selected pattern replaces the selected colour setting for that region. Pattern scaling and repeat behavior are determined by the active pattern's catalogue settings.

## 10. Selecting finishes and adjusting opacity

### 10.1 Finish selection

For a solid paint colour, select one of the finishes made available for that colour. The supported finish values include:

- Matte
- Eggshell
- Satin
- Semi-gloss
- Gloss

The available finish values depend on the finish options stored for the selected catalogue colour.

### 10.2 Opacity

Use the opacity control to adjust how strongly the applied colour or pattern appears on the wall region.

Lower opacity creates a lighter or more transparent effect. Higher opacity creates stronger coverage.

Each region's finish and opacity settings are saved with the project and saved-design snapshots.

## 11. Before/After preview and side-by-side comparison

The preview page provides these modes:

- **Painted Preview**: Shows the painted room canvas.
- **Original (Before)**: Shows the unchanged room image.
- **Before / After Side-by-Side**: Displays the original and painted images in separate panels.

Use the Preview Mode buttons to switch modes.

The preview is a visual estimate. Screen settings, lighting, wall texture, and paint product differences may cause the actual result to look different.

## 12. Saving a design

1. Create and adjust at least one wall region.
2. Apply colours or patterns.
3. Select **Save Design**.
4. Enter a design name of 1 to 100 characters.
5. If this is an existing project without an ownership confirmation, select the confirmation checkbox.
6. Submit the save form.

WallPalette stores:

- The design name
- A snapshot of wall selections
- Region colour/pattern settings
- The generated design image
- The creation date

The application allows multiple independent design versions for a project.

## 13. Downloading a design

1. Open the preview page.
2. Apply and review the wall selections.
3. Select **Download**.
4. The browser downloads the final painted image as a PNG file.

The export uses the project image dimensions and the current region settings.

## 14. Viewing and reopening saved designs

### 14.1 View saved designs

Open **Saved Designs** from the user navigation. The page lists designs from your projects.

From the dashboard, you can also view recent saved designs or select **View All Saved Designs**.

### 14.2 Reopen a saved design

1. Find the design in the saved-design list.
2. Select **Open Saved Visualization** or its equivalent design card button.
3. The preview opens with the saved wall-selection snapshot and settings.

Saved designs can be used as trials. Existing saved designs remain readable even if their project predates ownership-confirmation fields.

## 15. Submitting user feedback

1. Open the User Dashboard.
2. Find **Share Your Feedback (Optional)**.
3. Select a rating from 1 to 5.
4. Add an optional comment.
5. Submit the feedback.

The comment field accepts up to 1,000 characters. After successful submission, WallPalette displays a thank-you success message.

## 16. Admin login and dashboard overview

An account must have the `admin` role to access administrator pages.

After admin login, the sidebar provides:

- Dashboard
- Colour Management
- Design Management
- User Activity
- Saved Designs Overview
- System Configurations
- User Management
- User Feedback

The Admin Dashboard displays:

- Total room images uploaded
- Total saved designs
- Average completed-session duration
- User satisfaction rating
- Total feedback submissions

Use **Refresh** to update the displayed dashboard information manually.

## 17. Admin colour and pattern management

### 17.1 Colour management

Open **Colour Management**.

Administrators can:

1. Search colours by name, HEX value, or brand.
2. Select **Add New Colour**.
3. Enter the name, HEX value, brand, category names, and finishes.
4. Set whether the colour is active.
5. Save the colour.

Existing colours can be edited or removed. A referenced colour is deactivated instead of permanently deleted when existing projects or saved designs depend on it.

### 17.2 Pattern management

Open **Design Management**.

Administrators can:

1. Select **Add New Design**.
2. Enter the name, description, category, scale, and repeat setting.
3. Upload a JPG or PNG pattern image.
4. Set whether the pattern is active.
5. Save the pattern.

Existing patterns can be edited or removed. A referenced pattern is deactivated when existing projects or saved designs depend on it.

## 18. Admin user management

Open **User Management**.

Administrators can:

- Search by name or email
- Filter by user or admin role
- Refresh the list
- View account details
- Create a new account
- Edit name, email, role, or password
- Request deletion of eligible accounts

The administrator cannot delete their own account. Deletion is also blocked while a user has:

- Projects
- Sessions
- Feedback
- System-configuration history

Use the confirmation dialog before requesting deletion.

In the transaction-capable production database configuration, account deletion and password/session updates use database transactions. Standalone MongoDB may require a different deployment topology for complete protected deletion and atomic password-change behavior.

## 19. Admin feedback management

Open **User Feedback**.

The page shows:

- Average rating
- Total feedback submissions
- Individual ratings
- Optional comments
- User name and email when available
- Submission date and time

Use the rating filter to show all ratings or a specific 1–5 star rating.

Use **Refresh** or pagination controls to review feedback. A rating filter does not change the overall feedback summary.

## 20. Admin activity, saved designs and system configurations

### 20.1 User Activity

Open **User Activity** to review:

- Session starts
- Session endings
- Room image uploads
- Saved designs
- Feedback submissions

### 20.2 Saved Designs Overview

Open **Saved Designs Overview** to see a read-only list of saved designs with:

- Preview
- Design name
- Project name
- Owner name and email
- Region count
- Saved date

### 20.3 System configurations

Open **System Configurations** to view permitted non-secret application settings and update supported values.

Database credentials, JWT secrets, and media credentials remain in protected environment configuration and are not part of this page.

## 21. Troubleshooting common issues

### Login fails

- Confirm that the email address is correct.
- Confirm that the password is correct.
- If you cannot log in after checking your credentials, contact the application administrator for assistance.
- Registration passwords require at least 8 characters with one letter and one number.

### A protected page redirects to Login

The session may be expired or invalid. Log in again.

### Room image upload fails

Check that:

- The file is JPG or PNG
- The file does not exceed the configured size limit
- The image dimensions meet the minimum requirements
- The ownership confirmation checkbox is selected

### A wall selection cannot be saved

For existing projects without ownership confirmation, complete the ownership confirmation checkbox. Confirm that at least one wall region is selected where a non-empty selection is required.

### A colour or pattern is unavailable

The selected catalogue item may be inactive or unavailable. Ask an administrator to check the catalogue item.

### A saved design cannot be opened

Confirm that you are logged in with the account that owns the project. Refresh the Saved Designs page and try again.

### Download or preview does not work

- Confirm that at least one wall region exists.
- Refresh the page and reopen the preview.
- Confirm that the browser allows downloads and canvas content.
- Try again if a media image is still loading.

### Media access returns unauthorized or forbidden

- `401` means authentication is missing or the session is invalid.
- `403` means the authenticated account is not the owner or administrator.

Log in with the correct account.

### Admin page is not accessible

Only accounts assigned the `admin` role can open Admin pages.

## 22. Security and responsible usage notes

- Use a strong unique password.
- Do not share your account or authentication cookie.
- Always confirm that you own or have permission to use uploaded room images.
- Avoid including addresses, names, identification, confidential documents, or other sensitive information in room photographs.
- User and administrator sessions can expire through inactivity.
- Logout after using a shared or public computer.
- Administrators should grant roles carefully.
- Account deletion is restricted to preserve projects, sessions, feedback, and configuration history.
- Private room and generated-design media are intended for owner or administrator access.
- WallPalette is a visual planning aid. Final paint appearance may vary due to lighting, wall texture, screen display, and paint product differences.
