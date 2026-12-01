import mongoose from 'mongoose';

const pointSchema = new mongoose.Schema(
  {
    x: { type: Number, required: true, min: 0, max: 1 },
    y: { type: Number, required: true, min: 0, max: 1 },
  },
  { _id: false }
);

const appliedSettingsSchema = new mongoose.Schema(
  {
    colorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Color', default: null },
    patternId: { type: mongoose.Schema.Types.ObjectId, ref: 'Pattern', default: null },
    opacity: { type: Number, min: 0, max: 1, default: 0.75 },
    finish: { type: String, default: null },
    // Retained for SRS schema alignment; kept null in Phase 1 (no brightness UI)
    brightnessLevel: { type: Number, default: null },
  },
  { _id: false }
);

const regionSchema = new mongoose.Schema(
  {
    regionId: { type: String, required: true, trim: true },
    type: { type: String, enum: ['brush', 'polygon'], required: true },
    points: { type: [pointSchema], required: true },
    brushSize: { type: Number, default: null },
    appliedSettings: {
      type: appliedSettingsSchema,
      default: () => ({
        colorId: null,
        patternId: null,
        opacity: 0.75,
        finish: null,
        brightnessLevel: null,
      }),
    },
  },
  { _id: false }
);

const wallSelectionSchema = new mongoose.Schema(
  {
    coordinateVersion: { type: Number, default: 1 },
    regions: { type: [regionSchema], default: [] },
  },
  { _id: false }
);

const savedDesignSchema = new mongoose.Schema(
  {
    designId: { type: String, required: true },
    designName: { type: String, required: true, trim: true, maxlength: 100 },
    wallSelection: { type: wallSelectionSchema, required: true },
    finalImageUrl: { type: String, required: true },
    finalImagePublicId: { type: String, default: null },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    ownershipConfirmed: {
      type: Boolean,
      required: true,
      default: false,
    },
    ownershipConfirmedAt: {
      type: Date,
      default: null,
    },
    projectName: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      maxlength: [100, 'Project name cannot exceed 100 characters'],
    },
    originalImageUrl: {
      type: String,
      required: [true, 'Original room image URL is required'],
    },
    originalImagePublicId: {
      type: String,
      default: null,
    },
    imageWidth: {
      type: Number,
      required: true,
      min: 1,
    },
    imageHeight: {
      type: Number,
      required: true,
      min: 1,
    },
    wallSelection: {
      type: wallSelectionSchema,
      default: () => ({ coordinateVersion: 1, regions: [] }),
    },
    savedDesigns: {
      type: [savedDesignSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: 'projects',
  }
);

export const Project = mongoose.model('Project', projectSchema);
