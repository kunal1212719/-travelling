import { Trip } from '../models/Trip.js';
import { Activity } from '../models/Activity.js';
import { PackingItem } from '../models/PackingItem.js';
import { Invite } from '../models/Invite.js';
import { tripEvents } from '../utils/tripEventEmitter.js';

// Default curated cover photos based on destination keywords
const DEFAULT_COVERS = [
  'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80', // travel map
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80', // beach
  'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80', // japan
  'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=80', // paris
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80', // yosemite
  'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1200&q=80', // italy
];

// @desc    Get all trips for current user (owned or collaborated)
// @route   GET /api/trips
export const getMyTrips = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const trips = await Trip.find({
      $or: [{ ownerId: userId }, { 'collaborators.user': userId }],
    })
      .populate('ownerId', 'name email avatarUrl')
      .populate('collaborators.user', 'name email avatarUrl')
      .sort({ startDate: 1 });

    // Attach user role & spent budget to each trip
    const tripsWithStats = await Promise.all(
      trips.map(async (trip) => {
        const activities = await Activity.find({ tripId: trip._id }).select('cost');
        const totalSpent = activities.reduce((sum, a) => sum + (a.cost || 0), 0);
        const role = trip.getUserRole(userId);

        const tripObj = trip.toJSON();
        tripObj.role = role;
        tripObj.totalSpent = totalSpent;
        tripObj.activityCount = activities.length;
        return tripObj;
      })
    );

    res.json({
      success: true,
      count: tripsWithStats.length,
      data: tripsWithStats,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new trip
// @route   POST /api/trips
export const createTrip = async (req, res, next) => {
  try {
    const { title, destination, startDate, endDate, currency, budget, coverUrl } = req.body;

    if (!title || !destination || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Title, destination, start date, and end date are required',
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
      return res.status(400).json({
        success: false,
        message: 'End date cannot be earlier than start date',
      });
    }

    // Select random pleasant cover if not provided
    const randomCover = DEFAULT_COVERS[Math.floor(Math.random() * DEFAULT_COVERS.length)];

    const trip = await Trip.create({
      ownerId: req.user._id,
      title: title.trim(),
      destination: destination.trim(),
      startDate: start,
      endDate: end,
      currency: currency || 'USD',
      budget: Number(budget) || 0,
      coverUrl: coverUrl || randomCover,
      collaborators: [
        {
          user: req.user._id,
          role: 'owner',
        },
      ],
    });

    tripEvents.emit('trip:created', { trip, user: req.user });

    res.status(201).json({
      success: true,
      data: trip,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get trip by ID with activities & collaborators
// @route   GET /api/trips/:id
export const getTripById = async (req, res, next) => {
  try {
    const trip = req.trip; // populated by requireTripRole middleware
    const activities = await Activity.find({ tripId: trip._id }).sort({ dayNumber: 1, order: 1 });
    const packingItems = await PackingItem.find({ tripId: trip._id }).sort({ createdAt: -1 });

    const totalSpent = activities.reduce((sum, a) => sum + (Number(a.cost) || 0), 0);
    const remainingBudget = trip.budget > 0 ? trip.budget - totalSpent : null;

    res.json({
      success: true,
      data: {
        ...trip.toJSON(),
        role: req.tripRole,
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

// @desc    Update trip details
// @route   PUT /api/trips/:id
export const updateTrip = async (req, res, next) => {
  try {
    const { title, destination, startDate, endDate, currency, budget, coverUrl, isPublic } = req.body;
    const trip = req.trip;

    if (title) trip.title = title.trim();
    if (destination) trip.destination = destination.trim();
    if (startDate) trip.startDate = new Date(startDate);
    if (endDate) trip.endDate = new Date(endDate);
    if (currency) trip.currency = currency.toUpperCase().trim();
    if (budget !== undefined) trip.budget = Number(budget);
    if (coverUrl !== undefined) trip.coverUrl = coverUrl;
    if (isPublic !== undefined) trip.isPublic = Boolean(isPublic);

    await trip.save();

    res.json({
      success: true,
      data: trip,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete trip
// @route   DELETE /api/trips/:id
export const deleteTrip = async (req, res, next) => {
  try {
    const tripId = req.trip._id;

    // Delete trip and its cascade data
    await Trip.findByIdAndDelete(tripId);
    await Activity.deleteMany({ tripId });
    await PackingItem.deleteMany({ tripId });
    await Invite.deleteMany({ tripId });

    tripEvents.emit('trip:deleted', { tripId, userId: req.user._id });

    res.json({
      success: true,
      message: 'Trip and associated activities removed successfully',
    });
  } catch (error) {
    next(error);
  }
};
