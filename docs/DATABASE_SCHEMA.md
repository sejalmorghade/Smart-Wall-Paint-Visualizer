# WallPalette MongoDB Schema

This document describes the current Mongoose schemas in `backend/models`. Schema files are authoritative; this document does not imply a database migration or include fields absent from those schemas. MongoDB adds an `_id` ObjectId to each top-level document.

## Collections

### `users` — `User`

| Field | Type | Required | Default / validation |
|---|---|---:|---|
| `name` | String | Yes | Trimmed; 2–80 characters |
| `email` | String | Yes | Trimmed, lowercased, valid email; unique index |
| `passwordHash` | String | Yes | Password hash; excluded from queries by default |
| `role` | String | No | `user`; enum: `user`, `admin` |
| `createdAt` | Date | No | Set by Mongoose timestamps |
| `updatedAt` | Date | No | Set by Mongoose timestamps |

Indexes: unique `email` (declared with `unique: true`), plus the default `_id` index.

### `projects` — `Project`

| Field | Type | Required | Default / validation |
|---|---|---:|---|
| `userId` | ObjectId → `User` | Yes | Indexed; assigned from authenticated user |
| `ownershipConfirmed` | Boolean | Yes | `false`; new uploads store `true` only after explicit user confirmation |
| `ownershipConfirmedAt` | Date | No | `null`; set when the upload declaration is accepted |
| `projectName` | String | Yes | Trimmed; max 100 characters |
| `originalImageUrl` | String | Yes | Stored provider URL/path |
| `originalImagePublicId` | String | No | `null`; provider-specific media identifier |
| `imageWidth` | Number | Yes | Minimum 1 |
| `imageHeight` | Number | Yes | Minimum 1 |
| `wallSelection` | Object | No | `coordinateVersion: 1`, `regions: []` |
| `savedDesigns` | Array of embedded objects | No | Empty array |
| `createdAt`, `updatedAt` | Date | No | Set by Mongoose timestamps |

`wallSelection` contains `coordinateVersion` (Number, default `1`) and `regions` (array). Each region contains `regionId` (required String), `type` (`brush` or `polygon`), `points` (array of normalized `{x, y}` Numbers in `0..1`), `brushSize` (Number or `null`), and `appliedSettings`. Applied settings contain `colorId` (ObjectId → `Color` or `null`), `patternId` (ObjectId → `Pattern` or `null`), `opacity` (Number, default `0.75`, range `0..1`), `finish` (String or `null`), and `brightnessLevel` (Number or `null`; Phase 1 keeps it `null`).

Each `savedDesigns` entry contains `designId` (required String), `designName` (required String, max 100), a `wallSelection` snapshot, `finalImageUrl` (required String), `finalImagePublicId` (String or `null`), and `createdAt` (Date, default current time).

Indexes: `userId` (declared `index: true`), plus the default `_id` index. Nested point/region/settings and saved-design schemas do not have their own `_id`.

### `colors` — `Color`

Fields: `name` (required String, trimmed, max 80, indexed), `hexCode` (required uppercase `#RRGGBB` String), `rgb` (required object with `r`, `g`, `b` Numbers in `0..255`), `brand` (required String, trimmed, max 80), `finishes` (String array, default `['matte']`, must be nonempty), `categories` (String array, default `['Neutral']`), `swatchImageUrl` (String or `null`), `isActive` (Boolean, default `true`), and `createdAt`/`updatedAt` timestamps.

Indexes: `name` and the default `_id` index.

### `patterns` — `Pattern`

Fields: `name` (required String, trimmed, max 80), `description` (String, default `''`, max 300), `category` (required String, trimmed, max 60, indexed), `imageUrl` (required String), `publicId` (String or `null`), `dimensions` (required object with positive `width` and `height` Numbers), `scalingInfo` (`scale` Number, default `1`, range `0.1..10`; `repeat` enum, default `repeat`), `isActive` (Boolean, default `true`), and `createdAt`/`updatedAt` timestamps.

Indexes: `category` and the default `_id` index.

### `systemconfigs` — `SystemConfig`

Fields: `key` (required trimmed String, unique), `value` (required Mixed), `description` (String, default `''`), `updatedBy` (ObjectId → `User`, default `null`), and `createdAt`/`updatedAt` timestamps.

Indexes: unique `key` (declared with `unique: true`), plus the default `_id` index.

### `usersessions` — `UserSession`

Fields: `userId` (required ObjectId → `User`), `sessionIdentifier` (required unique String), `startedAt` (required Date, default current time), `lastActivityAt` (required Date, default current time), `endedAt` (Date or `null`), `durationSeconds` (Number or `null`, minimum 0), and `endReason` (`logout`, `inactivity_timeout`, `password_change`, or `null`).

Indexes: unique `sessionIdentifier`; compound `{ userId: 1, startedAt: -1 }`; default `_id`.

### `userfeedback` — `UserFeedback`

Fields: `userId` (required ObjectId → `User`), `rating` (required integer Number in `1..5`), `comment` (trimmed String or `null`, default `null`, max 1000), and `createdAt` (Date, default current time).

Indexes: `createdAt` and the default `_id` index. Feedback does not currently have a project reference.

## Relationships

- One `User` can own many `Project` and `UserSession` documents and submit many `UserFeedback` documents.
- Each `Project` references its owner using `userId`.
- A project region's `appliedSettings.colorId` and `patternId` reference `Color` and `Pattern`; the same references may occur in saved-design snapshots.
- A `SystemConfig.updatedBy` field can reference the administering `User`.
- `UserFeedback` has no `projectId`; feedback is associated only with its user.
- Deleting users is blocked while any associated project, session, feedback, or system-configuration updater reference exists. This intentional policy preserves referenced history and media.
- Legacy projects may have no `ownershipConfirmed` value. Existing read access remains available; a new wall/design modification requires an explicit ownership confirmation through the backend.

## Illustrative documents

The following examples use placeholder ObjectId strings and dates; they show only fields in the current schemas.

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
    "regions": [{
      "regionId": "region-1",
      "type": "polygon",
      "points": [{"x": 0.1, "y": 0.1}, {"x": 0.8, "y": 0.1}, {"x": 0.8, "y": 0.7}],
      "brushSize": null,
      "appliedSettings": {
        "colorId": "ObjectId(color)",
        "patternId": null,
        "opacity": 0.75,
        "finish": "matte",
        "brightnessLevel": null
      }
    }]
  },
  "savedDesigns": [],
  "createdAt": "2026-01-01T10:05:00.000Z",
  "updatedAt": "2026-01-01T10:05:00.000Z"
}
```

```json
{
  "_id": "ObjectId(color)",
  "name": "Ocean Breeze Blue",
  "hexCode": "#6FA3B8",
  "rgb": {"r": 111, "g": 163, "b": 184},
  "brand": "WallPalette Studio",
  "finishes": ["matte", "satin"],
  "categories": ["Blue", "Cool"],
  "swatchImageUrl": null,
  "isActive": true,
  "createdAt": "2026-01-01T10:00:00.000Z",
  "updatedAt": "2026-01-01T10:00:00.000Z"
}
```

```json
{
  "_id": "ObjectId(pattern)",
  "name": "Classic Linen Stripes",
  "description": "Subtle vertical stripe pattern",
  "category": "Geometric",
  "imageUrl": "/uploads/patterns/<uuid>.png",
  "publicId": "local:patterns/<uuid>.png",
  "dimensions": {"width": 32, "height": 32},
  "scalingInfo": {"scale": 1, "repeat": "repeat"},
  "isActive": true,
  "createdAt": "2026-01-01T10:00:00.000Z",
  "updatedAt": "2026-01-01T10:00:00.000Z"
}
```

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

```json
{
  "_id": "ObjectId(feedback)",
  "userId": "ObjectId(user)",
  "rating": 5,
  "comment": "The preview was easy to use.",
  "createdAt": "2026-01-01T10:30:00.000Z"
}
```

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
