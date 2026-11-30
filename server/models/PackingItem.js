import mongoose from 'mongoose';

const packingItemSchema = new mongoose.Schema(
  {
    tripId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
      index: true,
    },
    label: {
      type: String,
      required: [true, 'Packing item label is required'],
      trim: true,
      maxlength: [100, 'Label cannot exceed 100 characters'],
    },
    isPacked: {
      type: Boolean,
      default: false,
    },
    category: {
      type: String,
      default: 'General',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export const PackingItem = mongoose.model('PackingItem', packingItemSchema);
