import mongoose from 'mongoose';

const patternSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Pattern name is required'],
      trim: true,
      maxlength: [80, 'Pattern name cannot exceed 80 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, 'Description cannot exceed 300 characters'],
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Pattern category is required'],
      trim: true,
      maxlength: [60, 'Category cannot exceed 60 characters'],
      index: true,
    },
    imageUrl: {
      type: String,
      required: [true, 'Pattern image URL is required'],
    },
    publicId: {
      type: String,
      default: null,
    },
    dimensions: {
      width: { type: Number, required: true, min: 1 },
      height: { type: Number, required: true, min: 1 },
    },
    scalingInfo: {
      scale: { type: Number, default: 1, min: 0.1, max: 10 },
      repeat: { type: String, enum: ['repeat', 'repeat-x', 'repeat-y', 'no-repeat'], default: 'repeat' },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'patterns',
  }
);

export const Pattern = mongoose.model('Pattern', patternSchema);
