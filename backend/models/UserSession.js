import mongoose from 'mongoose';

const userSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    sessionIdentifier: {
      type: String,
      required: true,
      unique: true,
    },
    startedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    lastActivityAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    endedAt: {
      type: Date,
      default: null,
    },
    durationSeconds: {
      type: Number,
      default: null,
      min: 0,
    },
    endReason: {
      type: String,
      enum: ['logout', 'inactivity_timeout', 'password_change', null],
      default: null,
    },
  },
  {
    collection: 'usersessions',
  }
);

userSessionSchema.index({ userId: 1, startedAt: -1 });

export const UserSession = mongoose.model('UserSession', userSessionSchema);
