import mongoose from 'mongoose';
import crypto from 'crypto';

const collaboratorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: ['owner', 'editor', 'viewer'],
      default: 'viewer',
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const tripSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Trip title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    destination: {
      type: String,
      required: [true, 'Destination is required'],
      trim: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    currency: {
      type: String,
      default: 'USD',
      trim: true,
      uppercase: true,
      maxlength: 5,
    },
    budget: {
      type: Number,
      default: 0,
      min: [0, 'Budget must be a positive number'],
    },
    coverUrl: {
      type: String,
      default: '',
    },
    collaborators: [collaboratorSchema],
    shareToken: {
      type: String,
      unique: true,
      sparse: true,
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for calculating duration in days
tripSchema.virtual('durationDays').get(function () {
  if (!this.startDate || !this.endDate) return 1;
  const start = new Date(this.startDate);
  const end = new Date(this.endDate);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  return diffDays > 0 ? diffDays : 1;
});

// Method to generate or refresh public share token
tripSchema.methods.generateShareToken = function () {
  this.shareToken = crypto.randomBytes(16).toString('hex');
  return this.shareToken;
};

// Check role of a given user ID
tripSchema.methods.getUserRole = function (userId) {
  if (!userId) return null;
  const uId = userId.toString();
  const ownerString = this.ownerId?._id ? this.ownerId._id.toString() : this.ownerId?.toString();
  if (ownerString === uId) {
    return 'owner';
  }
  const collab = this.collaborators.find((c) => {
    if (!c.user) return false;
    const memberId = c.user._id ? c.user._id.toString() : c.user.toString();
    return memberId === uId;
  });
  return collab ? collab.role : null;
};

export const Trip = mongoose.model('Trip', tripSchema);
