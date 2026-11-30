import mongoose from 'mongoose';
import { Trip } from '../models/Trip.js';

export const requireTripRole = (allowedRoles = ['owner', 'editor', 'viewer']) => {
  return async (req, res, next) => {
    try {
      const tripId = req.params.id || req.params.tripId;

      if (!tripId || !mongoose.Types.ObjectId.isValid(tripId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid or missing trip ID',
        });
      }

      const trip = await Trip.findById(tripId).populate('collaborators.user', 'name email avatarUrl');

      if (!trip) {
        return res.status(404).json({
          success: false,
          message: 'Trip not found',
        });
      }

      const userId = req.user?._id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      const role = trip.getUserRole(userId);

      if (!role) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You are not a collaborator or owner of this trip.',
        });
      }

      if (!allowedRoles.includes(role)) {
        return res.status(403).json({
          success: false,
          message: `Access denied. Role "${role}" does not have permission for this action. Required: [${allowedRoles.join(', ')}]`,
        });
      }

      // Attach trip and resolved role to request
      req.trip = trip;
      req.tripRole = role;
      next();
    } catch (error) {
      next(error);
    }
  };
};
