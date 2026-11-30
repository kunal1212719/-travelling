import { Activity } from '../models/Activity.js';
import { Trip } from '../models/Trip.js';
import { tripEvents } from '../utils/tripEventEmitter.js';

// @desc    Add activity to a trip
// @route   POST /api/trips/:id/activities
export const addActivity = async (req, res, next) => {
  try {
    const tripId = req.trip._id;
    const { dayNumber, title, category, time, location, coordinates, cost, notes, order } = req.body;

    if (!title || !dayNumber) {
      return res.status(400).json({
        success: false,
        message: 'Activity title and day number are required',
      });
    }

    // Determine current highest order for this day
    let activityOrder = order;
    if (activityOrder === undefined) {
      const highest = await Activity.findOne({ tripId, dayNumber }).sort({ order: -1 }).select('order');
      activityOrder = highest ? highest.order + 1 : 0;
    }

    const activity = await Activity.create({
      tripId,
      dayNumber: Number(dayNumber),
      order: Number(activityOrder),
      title: title.trim(),
      category: category || 'Activity',
      time: time || '',
      location: location ? location.trim() : '',
      coordinates: coordinates || { lat: null, lng: null },
      cost: Number(cost) || 0,
      notes: notes || '',
    });

    tripEvents.emit('activity:added', { tripId, activity });

    res.status(201).json({
      success: true,
      data: activity,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an activity
// @route   PUT /api/activities/:id
export const updateActivity = async (req, res, next) => {
  try {
    const activityId = req.params.id;
    const activity = await Activity.findById(activityId);

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: 'Activity not found',
      });
    }

    // Verify user has owner or editor role for this activity's trip
    const trip = await Trip.findById(activity.tripId);
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Associated trip not found' });
    }

    const role = trip.getUserRole(req.user._id);
    if (role !== 'owner' && role !== 'editor') {
      return res.status(403).json({
        success: false,
        message: 'Only trip owners and editors can update activities',
      });
    }

    const { dayNumber, title, category, time, location, coordinates, cost, notes, order } = req.body;

    if (dayNumber !== undefined) activity.dayNumber = Number(dayNumber);
    if (title !== undefined) activity.title = title.trim();
    if (category !== undefined) activity.category = category;
    if (time !== undefined) activity.time = time;
    if (location !== undefined) activity.location = location.trim();
    if (coordinates !== undefined) activity.coordinates = coordinates;
    if (cost !== undefined) activity.cost = Number(cost);
    if (notes !== undefined) activity.notes = notes;
    if (order !== undefined) activity.order = Number(order);

    await activity.save();

    res.json({
      success: true,
      data: activity,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an activity
// @route   DELETE /api/activities/:id
export const deleteActivity = async (req, res, next) => {
  try {
    const activityId = req.params.id;
    const activity = await Activity.findById(activityId);

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: 'Activity not found',
      });
    }

    // Verify permissions
    const trip = await Trip.findById(activity.tripId);
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Associated trip not found' });
    }

    const role = trip.getUserRole(req.user._id);
    if (role !== 'owner' && role !== 'editor') {
      return res.status(403).json({
        success: false,
        message: 'Only trip owners and editors can delete activities',
      });
    }

    await Activity.findByIdAndDelete(activityId);

    res.json({
      success: true,
      message: 'Activity deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reorder or move activities across days
// @route   PATCH /api/trips/:id/activities/reorder
export const reorderActivities = async (req, res, next) => {
  try {
    const tripId = req.trip._id;
    const { activities, dayNumber } = req.body;

    if (!Array.isArray(activities)) {
      return res.status(400).json({
        success: false,
        message: 'Expected "activities" array with { id, order, dayNumber }',
      });
    }

    // Bulk write updates for high performance
    const bulkOps = activities.map((item, index) => {
      const updateFields = {
        order: item.order !== undefined ? Number(item.order) : index,
      };
      if (item.dayNumber !== undefined) {
        updateFields.dayNumber = Number(item.dayNumber);
      }

      return {
        updateOne: {
          filter: { _id: item.id || item._id, tripId },
          update: { $set: updateFields },
        },
      };
    });

    if (bulkOps.length > 0) {
      await Activity.bulkWrite(bulkOps);
    }

    tripEvents.emit('activity:reordered', {
      tripId,
      dayNumber: dayNumber || 'multiple',
      count: activities.length,
    });

    const updatedActivities = await Activity.find({ tripId }).sort({ dayNumber: 1, order: 1 });

    res.json({
      success: true,
      data: updatedActivities,
    });
  } catch (error) {
    next(error);
  }
};
