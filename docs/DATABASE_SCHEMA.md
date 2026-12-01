# WallPalette MongoDB Schema

This document describes the current Mongoose schemas implemented in `backend/models`. The Mongoose model definitions are the authoritative source for field names, data types, defaults, validation rules, and indexes.

MongoDB automatically adds an `_id` ObjectId to top-level documents. Embedded schemas configured with `_id: false` do not receive individual `_id` fields.

## Collections

### 1. `users` — `User`

| Field          | Type   | Required | Default / Validation                                              |
| -------------- | ------ | -------- | ----------------------------------------------------------------- |
| `name`         | String | Yes      | Trimmed; minimum 2 and maximum 80 characters                      |
| `email`        | String | Yes      | Trimmed, lowercased, valid email format; unique                   |
| `passwordHash` | String | Yes      | Password hash; excluded from queries by default (`select: false`) |
| `role`         | String | No       | Default: `user`; enum: `user`, `admin`                            |
| `createdAt`    | Date   | No       | Automatically managed by Mongoose timestamps                      |
| `updatedAt`    | Date   | No       | Automatically managed by Mongoose timestamps                      |

**Indexes:**

- Unique index on `email`.
- Default MongoDB `_id` index.

**Additional behavior:**

- The `toSafeObject()` method returns the user's safe public fields without exposing `passwordHash`.

### 2. `projects` — `Project`

| Field                   | Type                      | Required | Default / Validation                                |
| ----------------------- | ------------------------- | -------- | --------------------------------------------------- |
| `userId`                | ObjectId → `User`         | Yes      | Indexed; references the authenticated user          |
| `ownershipConfirmed`    | Boolean                   | Yes      | Default: `false`                                    |
| `ownershipConfirmedAt`  | Date                      | No       | Default: `null`                                     |
| `projectName`           | String                    | Yes      | Trimmed; maximum 100 characters                     |
| `originalImageUrl`      | String                    | Yes      | Stored provider URL or local media path             |
| `originalImagePublicId` | String                    | No       | Default: `null`; provider-specific media identifier |
| `imageWidth`            | Number                    | Yes      | Minimum: 1                                          |
| `imageHeight`           | Number                    | Yes      | Minimum: 1                                          |
| `wallSelection`         | Embedded object           | No       | Default: `coordinateVersion: 1`, `regions: []`      |
| `savedDesigns`          | Array of embedded objects | No       | Default: empty array                                |
| `createdAt`             | Date                      | No       | Automatically managed by Mongoose timestamps        |
| `updatedAt`             | Date                      | No       | Automatically managed by Mongoose timestamps        |

**`wallSelection` structure**

- `coordinateVersion`: Number; default `1`.
- `regions`: Array of wall-selection regions.

Each region contains:

| Field             | Type                     | Validation / Default               |
| ----------------- | ------------------------ | ---------------------------------- |
| `regionId`        | String                   | Required; trimmed                  |
| `type`            | String                   | Required; enum: `brush`, `polygon` |
| `points`          | Array of embedded points | Required                           |
| `brushSize`       | Number                   | Default: `null`                    |
| `appliedSettings` | Embedded object          | Default settings provided          |

Each point contains:

- `x`: Number; required; range `0..1`.
- `y`: Number; required; range `0..1`.

Each `appliedSettings` object contains:

| Field             | Type                 | Validation / Default                 |
| ----------------- | -------------------- | ------------------------------------ |
| `colorId`         | ObjectId → `Color`   | Default: `null`                      |
| `patternId`       | ObjectId → `Pattern` | Default: `null`                      |
| `opacity`         | Number               | Default: `0.75`; range `0..1`        |
| `finish`          | String               | Default: `null`                      |
| `brightnessLevel` | Number               | Default: `null`; reserved in Phase 1 |

`brightnessLevel` is retained for schema alignment and compatibility. It is not an active brightness-adjustment feature in Phase 1.

**`savedDesigns` structure**

Each saved-design entry contains:

| Field                | Type            | Validation / Default                       |
| -------------------- | --------------- | ------------------------------------------ |
| `designId`           | String          | Required                                   |
| `designName`         | String          | Required; trimmed; maximum 100 characters  |
| `wallSelection`      | Embedded object | Required; stores a wall-selection snapshot |
| `finalImageUrl`      | String          | Required                                   |
| `finalImagePublicId` | String          | Default: `null`                            |
| `createdAt`          | Date            | Default: current date and time             |

**Indexes:**

- Index on `userId`.
- Default MongoDB `_id` index.

The embedded point, region, applied-settings, wall-selection, and saved-design schemas use `_id: false`.

### 3. `colors` — `Color`

| Field            | Type         | Required | Default / Validation                                   |
| ---------------- | ------------ | -------- | ------------------------------------------------------ |
| `name`           | String       | Yes      | Trimmed; maximum 80 characters; indexed                |
| `hexCode`        | String       | Yes      | Trimmed, uppercase; must match `#RRGGBB`               |
| `rgb`            | Object       | Yes      | Required `r`, `g`, `b` Number values, each in `0..255` |
| `brand`          | String       | Yes      | Trimmed; maximum 80 characters                         |
| `finishes`       | String array | No       | Default: `['matte']`; must contain at least one value  |
| `categories`     | String array | No       | Default: `['Neutral']`                                 |
| `swatchImageUrl` | String       | No       | Default: `null`                                        |
| `isActive`       | Boolean      | No       | Default: `true`                                        |
| `createdAt`      | Date         | No       | Automatically managed by Mongoose timestamps           |
| `updatedAt`      | Date         | No       | Automatically managed by Mongoose timestamps           |

**Indexes:**

- Index on `name`.
- Default MongoDB `_id` index.

Note: The implemented schema uses `categories` as the colour classification field.

### 4. `patterns` — `Pattern`

| Field                | Type    | Required | Default / Validation                                                   |
| -------------------- | ------- | -------- | ---------------------------------------------------------------------- |
| `name`               | String  | Yes      | Trimmed; maximum 80 characters                                         |
| `description`        | String  | No       | Trimmed; default: `''`; maximum 300 characters                         |
| `category`           | String  | Yes      | Trimmed; maximum 60 characters; indexed                                |
| `imageUrl`           | String  | Yes      | Pattern image URL or local media path                                  |
| `publicId`           | String  | No       | Default: `null`; provider-specific media identifier                    |
| `dimensions`         | Object  | Yes      | Required positive `width` and `height` Numbers; minimum 1              |
| `scalingInfo.scale`  | Number  | No       | Default: `1`; range `0.1..10`                                          |
| `scalingInfo.repeat` | String  | No       | Default: `repeat`; enum: `repeat`, `repeat-x`, `repeat-y`, `no-repeat` |
| `isActive`           | Boolean | No       | Default: `true`                                                        |
| `createdAt`          | Date    | No       | Automatically managed by Mongoose timestamps                           |
| `updatedAt`          | Date    | No       | Automatically managed by Mongoose timestamps                           |

**Indexes:**

- Index on `category`.
- Default MongoDB `_id` index.

### 5. `systemconfigs` — `SystemConfig`

| Field         | Type              | Required | Default / Validation                         |
| ------------- | ----------------- | -------- | -------------------------------------------- |
| `key`         | String            | Yes      | Trimmed; unique                              |
| `value`       | Mixed             | Yes      | Required; supports different value types     |
| `description` | String            | No       | Trimmed; default: `''`                       |
| `updatedBy`   | ObjectId → `User` | No       | Default: `null`                              |
| `createdAt`   | Date              | No       | Automatically managed by Mongoose timestamps |
| `updatedAt`   | Date              | No       | Automatically managed by Mongoose timestamps |

**Indexes:**

- Unique index on `key`.
- Default MongoDB `_id` index.

### 6. `usersessions` — `UserSession`

| Field               | Type              | Required | Default / Validation                                                             |
| ------------------- | ----------------- | -------- | -------------------------------------------------------------------------------- |
| `userId`            | ObjectId → `User` | Yes      | References the associated user                                                   |
| `sessionIdentifier` | String            | Yes      | Unique                                                                           |
| `startedAt`         | Date              | Yes      | Default: current date and time                                                   |
| `lastActivityAt`    | Date              | Yes      | Default: current date and time                                                   |
| `endedAt`           | Date              | No       | Default: `null`                                                                  |
| `durationSeconds`   | Number            | No       | Default: `null`; minimum: 0                                                      |
| `endReason`         | String            | No       | Default: `null`; enum: `logout`, `inactivity_timeout`, `password_change`, `null` |

**Indexes:**

- Unique index on `sessionIdentifier`.
- Compound index on `{ userId: 1, startedAt: -1 }`.
- Default MongoDB `_id` index.

Note: This schema does not enable automatic Mongoose timestamps. Session dates are explicitly defined fields.

### 7. `userfeedback` — `UserFeedback`

| Field       | Type              | Required | Default / Validation                              |
| ----------- | ----------------- | -------- | ------------------------------------------------- |
| `userId`    | ObjectId → `User` | Yes      | References the user submitting feedback           |
| `rating`    | Number            | Yes      | Integer; range `1..5`                             |
| `comment`   | String            | No       | Trimmed; default: `null`; maximum 1000 characters |
| `createdAt` | Date              | No       | Default: current date and time; indexed           |

**Indexes:**

- Index on `createdAt`.
- Default MongoDB `_id` index.

Note: This schema does not enable automatic Mongoose timestamps. It has no `updatedAt` field and does not currently contain a `projectId` reference.

## Relationships

- One `User` can own multiple `Project` documents.
- One `User` can have multiple `UserSession` documents.
- One `User` can submit multiple `UserFeedback` documents.
- Each `Project` references its owner through `userId`.
- Each wall-selection region can reference a `Color` through `appliedSettings.colorId` and a `Pattern` through `appliedSettings.patternId`.
- Saved-design snapshots can contain the same colour and pattern references.
- `SystemConfig.updatedBy` can reference the administering `User`.
- `UserFeedback` is associated with a user only; it has no `projectId` field.

## Ownership and Data Handling Notes

- New room-image uploads require an explicit ownership confirmation.
- `ownershipConfirmed` and `ownershipConfirmedAt` record the confirmation.
- Legacy projects may not have an ownership confirmation value. Existing read access remains available, while new wall/design modifications require the backend ownership-confirmation flow.
- Backend deletion rules protect users from deletion while associated project, session, feedback, or system-configuration references exist. These application-level rules are separate from the Mongoose schema definitions.
- Media URLs or paths and provider-specific identifiers are stored in MongoDB. The actual media files are stored by the configured media provider.

## Illustrative Documents

The following examples are illustrative only. ObjectId strings and dates are placeholders, and password hashes are represented by placeholders. They demonstrate the schema structure rather than actual production records.

### User

```json
{
  "_id": "ObjectId(user)",
  "name": "Sample User",
  "email": "sample@example.test",
  "passwordHash": "<bcrypt hash>",
  "role": "user",
  "createdAt": "2026-01-01T10:00:00.000Z",
  "updatedAt": "2026-01-01T10:00:00.000Z"
}
```

### Project

```json
{
  "_id": "ObjectId(project)",
  "userId": "ObjectId(user)",
  "ownershipConfirmed": true,
  "ownershipConfirmedAt": "2026-01-01T10:05:00.000Z",
  "projectName": "Living Room",
  "originalImageUrl": "/uploads/rooms/<uuid>.jpg",
  "originalImagePublicId": "local:rooms/<uuid>.jpg",
  "imageWidth": 1200,
  "imageHeight": 800,
  "wallSelection": {
    "coordinateVersion": 1,
    "regions": [
      {
        "regionId": "region-1",
        "type": "polygon",
        "points": [
          { "x": 0.1, "y": 0.1 },
          { "x": 0.8, "y": 0.1 },
          { "x": 0.8, "y": 0.7 }
        ],
        "brushSize": null,
        "appliedSettings": {
          "colorId": "ObjectId(color)",
          "patternId": null,
          "opacity": 0.75,
          "finish": "matte",
          "brightnessLevel": null
        }
      }
    ]
  },
  "savedDesigns": [],
  "createdAt": "2026-01-01T10:05:00.000Z",
  "updatedAt": "2026-01-01T10:05:00.000Z"
}
```

### Color

```json
{
  "_id": "ObjectId(color)",
  "name": "Ocean Breeze Blue",
  "hexCode": "#6FA3B8",
  "rgb": { "r": 111, "g": 163, "b": 184 },
  "brand": "WallPalette Studio",
  "finishes": ["matte", "satin"],
  "categories": ["Blue", "Cool"],
  "swatchImageUrl": null,
  "isActive": true,
  "createdAt": "2026-01-01T10:00:00.000Z",
  "updatedAt": "2026-01-01T10:00:00.000Z"
}
```

### Pattern

```json
{
  "_id": "ObjectId(pattern)",
  "name": "Classic Linen Stripes",
  "description": "Subtle vertical stripe pattern",
  "category": "Geometric",
  "imageUrl": "/uploads/patterns/<uuid>.png",
  "publicId": "local:patterns/<uuid>.png",
  "dimensions": { "width": 32, "height": 32 },
  "scalingInfo": {
    "scale": 1,
    "repeat": "repeat"
  },
  "isActive": true,
  "createdAt": "2026-01-01T10:00:00.000Z",
  "updatedAt": "2026-01-01T10:00:00.000Z"
}
```

### System Configuration

```json
{
  "_id": "ObjectId(config)",
  "key": "maxUploadSizeMB",
  "value": 10,
  "description": "Maximum uploaded image size in megabytes",
  "updatedBy": "ObjectId(user)",
  "createdAt": "2026-01-01T10:00:00.000Z",
  "updatedAt": "2026-01-01T10:00:00.000Z"
}
```

### User Feedback

```json
{
  "_id": "ObjectId(feedback)",
  "userId": "ObjectId(user)",
  "rating": 5,
  "comment": "The preview was easy to use.",
  "createdAt": "2026-01-01T10:30:00.000Z"
}
```

### User Session

```json
{
  "_id": "ObjectId(session)",
  "userId": "ObjectId(user)",
  "sessionIdentifier": "<random UUID>",
  "startedAt": "2026-01-01T10:00:00.000Z",
  "lastActivityAt": "2026-01-01T10:30:00.000Z",
  "endedAt": "2026-01-01T10:30:00.000Z",
  "durationSeconds": 1800,
  "endReason": "logout"
}
```

---

**Schema maintenance:** Update this document whenever a Mongoose model's fields, defaults, validation rules, relationships, or indexes change.
