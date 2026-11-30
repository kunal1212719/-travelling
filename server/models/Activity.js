import mongoose from 'mongoose';

export const ACTIVITY_CATEGORIES = [
  'Sightseeing',
  'Food & Dining',
  'Transport',
  'Flight',
  'Lodging',
  'Activity',
  'Shopping',
  'Entertainment',
  'Other',
];

const activitySchema = new mongoose.Schema(
  {
    tripId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
      index: true,
    },
    dayNumber: {
      type: Number,
      required: [true, 'Day number is required'],
      min: 1,
    },
    order: {
      type: Number,
      default: 0,
    },
    title: {
      type: String,
      required: [true, 'Activity title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    category: {
      type: String,
      enum: ACTIVITY_CATEGORIES,
      default: 'Activity',
    },
    time: {
      type: String,
      default: '', // e.g. "09:00", "14:30"
    },
    location: {
      type: String,
      default: '',
      trim: true,
    },
    coordinates: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },
    cost: {
      type: Number,
      default: 0,
      min: [0, 'Cost must be non-negative'],
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

activitySchema.index({ tripId: 1, dayNumber: 1, order: 1 });

export const Activity = mongoose.model('Activity', activitySchema);
