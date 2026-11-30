import { Trip } from '../models/Trip.js';
import { Activity } from '../models/Activity.js';
import { PackingItem } from '../models/PackingItem.js';

// @desc    Toggle trip public sharing & generate share token
// @route   PATCH /api/trips/:id/share
export const togglePublicShare = async (req, res, next) => {
  try {
    const trip = req.trip;
    const { isPublic } = req.body;

    if (isPublic !== undefined) {
      trip.isPublic = Boolean(isPublic);
    } else {
      trip.isPublic = !trip.isPublic;
    }

    if (trip.isPublic && !trip.shareToken) {
      trip.generateShareToken();
    }

    await trip.save();

    res.json({
      success: true,
      data: {
        isPublic: trip.isPublic,
        shareToken: trip.shareToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get public read-only trip by shareToken
// @route   GET /api/public/trips/:shareToken
export const getPublicTrip = async (req, res, next) => {
  try {
    const { shareToken } = req.params;

    const trip = await Trip.findOne({ shareToken, isPublic: true })
      .populate('ownerId', 'name avatarUrl');

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'This itinerary is either private or the link is invalid.',
      });
    }

    const activities = await Activity.find({ tripId: trip._id }).sort({ dayNumber: 1, order: 1 });
    const packingItems = await PackingItem.find({ tripId: trip._id }).sort({ createdAt: -1 });

    const totalSpent = activities.reduce((sum, a) => sum + (Number(a.cost) || 0), 0);
    const remainingBudget = trip.budget > 0 ? trip.budget - totalSpent : null;

    res.json({
      success: true,
      data: {
        _id: trip._id,
        title: trip.title,
        destination: trip.destination,
        startDate: trip.startDate,
        endDate: trip.endDate,
        durationDays: trip.durationDays,
        currency: trip.currency,
        budget: trip.budget,
        coverUrl: trip.coverUrl,
        isPublic: trip.isPublic,
        owner: trip.ownerId,
        totalSpent,
        remainingBudget,
        activities,
        packingItems,
      },
    });
  } catch (error) {
    next(error);
  }
};
