import mongoose from 'mongoose';

const colorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Colour name is required'],
      trim: true,
      maxlength: [80, 'Colour name cannot exceed 80 characters'],
      index: true,
    },
    hexCode: {
      type: String,
      required: [true, 'HEX code is required'],
      uppercase: true,
      trim: true,
      match: [/^#[0-9A-F]{6}$/, 'HEX code must be in #RRGGBB format'],
    },
    rgb: {
      r: { type: Number, required: true, min: 0, max: 255 },
      g: { type: Number, required: true, min: 0, max: 255 },
      b: { type: Number, required: true, min: 0, max: 255 },
    },
    brand: {
      type: String,
      required: [true, 'Brand is required'],
      trim: true,
      maxlength: [80, 'Brand cannot exceed 80 characters'],
    },
    finishes: {
      type: [String],
      default: ['matte'],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one finish option is required',
      },
    },
    categories: {
      type: [String],
      default: ['Neutral'],
    },
    swatchImageUrl: {
      type: String,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'colors',
  }
);

export const Color = mongoose.model('Color', colorSchema);
