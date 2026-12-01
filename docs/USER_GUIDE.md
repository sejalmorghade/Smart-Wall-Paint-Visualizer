# WallPalette – User Guide

**Project:** Smart Wall Paint Visualizer
**Product Name:** WallPalette
**Tagline:** Visualize Your Space. Choose Your Shade.
**Version:** 1.0.0

---

## 1. Introduction

WallPalette is a web-based Smart Wall Paint Visualizer that helps users preview different paint colours and patterns on their room images before making a painting decision.

Users can upload room images, manually select wall regions using Brush or Polygon tools, apply colours and patterns, adjust paint settings, compare previews, and save or download their designs.

The application provides separate User and Admin roles.

## 2. System Requirements

### 2.1 Supported Devices

- Desktop computers and laptops.
- Tablets with a supported modern web browser.

### 2.2 Supported Browsers

Use an updated version of a modern browser such as:

- Google Chrome
- Microsoft Edge
- Mozilla Firefox

### 2.3 Image Requirements

- Supported formats: JPG, JPEG, and PNG.
- Upload images that clearly show the room and its walls.
- Use images that you own or have permission to use.
- Image uploads must comply with the application's configured size and dimension limits.

## 3. Accessing WallPalette

Open the deployed application using:

**https://wallpalette.duckdns.org**

The application provides Login and Registration options.

## 4. User Registration

New users can create an account by following these steps:

1. Open the WallPalette application.
2. Select the Register option.
3. Enter the required registration details.
4. Submit the registration form.
5. After successful registration, log in using the registered credentials.

Use a valid email address and a secure password.

## 5. User Login

1. Open the application.
2. Enter your registered email address.
3. Enter your password.
4. Select Login.
5. After successful authentication, the User Dashboard will open.

Users can log out using the Logout option.

## 6. User Dashboard

The User Dashboard provides access to the main application features.

Users can:

- Upload room images.
- Create and manage painting projects.
- Select wall regions.
- Apply paint colours and patterns.
- Preview design changes.
- Save and download designs.
- Access previously saved designs.
- Submit feedback.

## 7. Uploading a Room Image

1. Open the image upload section from the dashboard.
2. Select a JPG, JPEG, or PNG room image.
3. Enter a project name if the upload form requests one. The application stores a project name with every uploaded room image.
4. Confirm that you own the image or have permission to use it.
5. Submit the upload.
6. After successful upload, proceed to wall selection.

**Tip:** Use a clear room photograph with visible wall boundaries for better manual selection.

## 8. Wall Selection

WallPalette provides two manual wall-selection tools:

### 8.1 Polygon Selection

1. Open the wall-selection workspace.
2. Select the Polygon tool.
3. Click around the boundary of the wall to create selection points.
4. Complete the polygon to create the selected region.
5. Repeat the process for additional wall regions if required.
6. Edit or remove selections when necessary.

Polygon selection is useful for walls with relatively clear and straight boundaries.

### 8.2 Brush Selection

1. Select the Brush tool.
2. Adjust the brush size if the option is available.
3. Move the brush over the wall area to select it.
4. Add or remove selected areas using the available selection controls.
5. Repeat until the required wall region is covered.

Brush selection is useful for irregular wall boundaries and detailed areas.

### 8.3 Managing Wall Selections

- Multiple wall regions can be selected.
- Users can edit or remove selections.
- Separate regions can be used to create dual-tone designs.
- Review the selected areas before proceeding.

**Note:** Wall detection and selection are manual. The application does not automatically detect walls using AI.

## 9. Choosing Paint Colours

1. Open the colour selection section.
2. Browse the available colour palette.
3. Select a colour to apply it to the selected wall region.
4. Review the preview.
5. Repeat for other selected regions if required.

Colour information may include:

- Colour name
- HEX code
- RGB values
- Brand
- Available finishes
- Colour category

The available colour options depend on the catalogue maintained by the Admin.

## 10. Applying Patterns

1. Open the pattern selection section.
2. Browse the available patterns.
3. Select a pattern.
4. Apply it to the selected wall region.
5. Review the resulting preview.

Pattern availability depends on the patterns maintained in the application catalogue.

## 11. Adjusting Paint Settings

Users can customize the appearance of the selected paint using the available settings.

### 11.1 Opacity

Opacity controls how strongly the applied colour or pattern appears over the original wall image.

- Higher opacity makes the applied paint more prominent.
- Lower opacity allows more of the original image to remain visible.

### 11.2 Paint Finish

Available paint finishes may include:

- Matte
- Eggshell
- Satin
- Semi-gloss
- Gloss

The available finishes depend on the selected colour's catalogue configuration.

## 12. Creating Dual-Tone Designs

Users can create dual-tone designs by applying different colours to multiple selected wall regions.

Steps:

1. Select the first wall region.
2. Apply the desired colour.
3. Select another wall region.
4. Apply a different colour.
5. Review the combined preview.
6. Adjust the selections or colours if required.

## 13. Previewing Designs

WallPalette provides preview options to help users evaluate their paint choices.

Users can:

- View the original room image.
- View the painted result.
- Compare before-and-after appearances.
- Use side-by-side comparison where available.
- Try different colour and pattern combinations.

Users can make multiple design trials before saving their preferred result.

**Note:** The preview is a visual representation of the selected paint settings. Actual paint appearance may vary depending on lighting, surface texture, and display settings.

## 14. Saving a Design

1. Complete the wall selection and paint customization.
2. Review the final preview.
3. Select the Save Design option.
4. Follow any confirmation prompts.
5. The saved design becomes available through the saved designs section.

Users can save multiple design trials for a project.

## 15. Viewing Saved Designs

1. Open the Saved Designs section from the dashboard.
2. Browse the available saved designs.
3. Select a design to view its details or preview.
4. Use the available actions to manage or download the design.

Saved designs are associated with their respective user accounts.

## 16. Downloading a Design

1. Open the required saved design or its preview.
2. Select the Download option.
3. The design image will be downloaded to the device, subject to browser download settings.

## 17. Submitting Feedback

Users can submit feedback about their experience.

1. Open the feedback section.
2. Select a rating from 1 to 5.
3. Enter an optional comment.
4. Submit the feedback.

Feedback helps administrators review user satisfaction.

## 18. Admin Access

Administrators use the Admin role to access application management features.

After logging in with valid Admin credentials, the Admin Dashboard becomes available.

The Admin Dashboard provides access to the management modules and application statistics.

## 19. Admin Dashboard and Management

### 19.1 Dashboard KPIs

The Admin Dashboard displays key application metrics, including:

- Uploaded images
- Saved designs
- Average session duration
- User satisfaction feedback

### 19.2 Colour Management

Administrators can manage the colour catalogue.

Available management operations include:

- Adding colours.
- Updating colour details.
- Managing HEX and RGB values.
- Managing brand and finish information.
- Managing colour categories and swatch information.
- Deactivating colours when required.

Existing colours can be edited or removed. If a colour is referenced by existing projects or saved designs, it is deactivated instead of being permanently deleted.

### 19.3 Pattern Management

Administrators can manage the pattern catalogue.

Available management operations include:

- Adding patterns.
- Updating pattern information.
- Managing pattern descriptions and categories.
- Managing pattern images.
- Managing pattern dimensions and scaling information.
- Deactivating patterns when required.

Existing patterns can be edited or removed. If a pattern is referenced by existing projects or saved designs, it is deactivated instead of being permanently deleted.

### 19.4 User Management

Administrators can access user-management features to review and manage registered accounts according to their assigned permissions.

### 19.5 Activity and Saved Design Management

Administrators can review application activity and saved design information through the available management sections.

### 19.6 System Configuration

Administrators can view and manage supported application configuration settings.

## 20. Account and Data Security

WallPalette uses authenticated user accounts and role-based access.

Important security measures include:

- JWT-based authentication.
- Secure HttpOnly authentication cookies.
- CSRF protection for applicable requests.
- User and Admin role separation.
- Access restrictions for private user projects and design media.

Users should:

- Keep their login credentials private.
- Log out when using a shared device.
- Avoid uploading images they do not own or have permission to use.

User deletion is subject to backend safeguards that protect associated projects, sessions, feedback, and configuration history.

## 21. Troubleshooting

### 21.1 Unable to Register

- Check that all required fields are completed.
- Verify the email address format.
- Check whether the email address is already registered.
- Review the displayed validation message.

### 21.2 Unable to Log In

- Verify your email address and password.
- Ensure that your account is registered.
- Refresh the page and try again.
- Contact the application administrator if the issue continues.

### 21.3 Image Upload Failed

- Confirm that the image is in JPG, JPEG, or PNG format.
- Check the image size and dimensions against the application's configured limits.
- Check your internet connection.
- Try uploading another supported image.

### 21.4 Wall Selection Is Not Working

- Make sure the correct selection tool is selected.
- Check that the image has loaded properly.
- Make sure the required wall-selection regions are created and saved before proceeding to paint preview or saving a design.
- Try refreshing the workspace if the issue continues.

### 21.5 Colour or Pattern Is Not Appearing

- Confirm that a wall region is selected.
- Check that the selected colour or pattern is active and available.
- Review the opacity setting.
- Try selecting the colour or pattern again.

### 21.6 Unable to Save a Design

- Confirm that the required wall selections and paint settings are applied.
- Check for any validation messages.
- Ensure that you are logged in.
- Retry the save operation.

### 21.7 Download Is Not Starting

- Check your browser's download settings.
- Allow downloads for the application if prompted.
- Check the browser's download history.

## 22. Important Notes

- WallPalette is a visual paint-preview application.
- Wall selection is performed manually using Brush and Polygon tools.
- Actual paint results may differ from screen previews.
- Available colours, patterns, and finishes depend on the application catalogue.
- Users should upload only images they own or are authorized to use.
- Some management operations are restricted to Admin accounts.

## 23. Support

For application-related issues, contact the project administrator or development team through the support channel provided by your organization.

---

**WallPalette**
_Visualize Your Space. Choose Your Shade._
