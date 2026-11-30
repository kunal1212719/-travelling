import { Invite } from '../models/Invite.js';
import { Trip } from '../models/Trip.js';
import { User } from '../models/User.js';
import { tripEvents } from '../utils/tripEventEmitter.js';

// @desc    Invite user to collaborate on trip
// @route   POST /api/trips/:id/invites
export const createInvite = async (req, res, next) => {
  try {
    const trip = req.trip;
    const { email, role } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide recipient email address',
      });
    }

    const cleanEmail = email.toLowerCase().trim();
    const assignedRole = role === 'editor' ? 'editor' : 'viewer';

    // Check if invitee is the trip owner
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser && trip.ownerId.toString() === existingUser._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'User is already the trip owner',
      });
    }

    // Check if user is already a collaborator
    if (existingUser) {
      const alreadyCollab = trip.collaborators.some(
        (c) => c.user && c.user._id.toString() === existingUser._id.toString()
      );
      if (alreadyCollab) {
        return res.status(400).json({
          success: false,
          message: 'User is already a collaborator on this trip',
        });
      }
    }

    // Check for existing pending invite
    let invite = await Invite.findOne({
      tripId: trip._id,
      email: cleanEmail,
      status: 'pending',
    });

    if (invite) {
      // Refresh token & expiration
      invite.token = Invite.generateToken();
      invite.role = assignedRole;
      invite.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      await invite.save();
    } else {
      invite = await Invite.create({
        tripId: trip._id,
        email: cleanEmail,
        role: assignedRole,
        token: Invite.generateToken(),
      });
    }

    tripEvents.emit('invite:sent', { tripId: trip._id, email: cleanEmail, role: assignedRole });

    res.status(201).json({
      success: true,
      message: `Invitation successfully sent to ${cleanEmail}`,
      data: invite,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept invitation using token
// @route   POST /api/invites/:token/accept
export const acceptInvite = async (req, res, next) => {
  try {
    const { token } = req.params;
    const userId = req.user._id;

    const invite = await Invite.findOne({ token, status: 'pending' });
    if (!invite) {
      return res.status(404).json({
        success: false,
        message: 'Invitation not found or has already been accepted/expired',
      });
    }

    if (new Date() > new Date(invite.expiresAt)) {
      invite.status = 'declined';
      await invite.save();
      return res.status(400).json({
        success: false,
        message: 'This invitation has expired',
      });
    }

    const trip = await Trip.findById(invite.tripId);
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'The associated trip no longer exists',
      });
    }

    // Add user as collaborator if not already added
    const isAlreadyCollab = trip.collaborators.some(
      (c) => c.user && c.user.toString() === userId.toString()
    );

    if (!isAlreadyCollab) {
      trip.collaborators.push({
        user: userId,
        role: invite.role,
        joinedAt: new Date(),
      });
      await trip.save();
    }

    invite.status = 'accepted';
    await invite.save();

    tripEvents.emit('invite:accepted', {
      tripId: trip._id,
      user: req.user,
      role: invite.role,
    });

    res.json({
      success: true,
      message: `You joined "${trip.title}" as ${invite.role}!`,
      tripId: trip._id,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get trip invites (pending)
// @route   GET /api/trips/:id/invites
export const getTripInvites = async (req, res, next) => {
  try {
    const tripId = req.trip._id;
    const invites = await Invite.find({ tripId, status: 'pending' }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: invites,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get pending invites for current logged-in user
// @route   GET /api/invites/my-pending
export const getMyPendingInvites = async (req, res, next) => {
  try {
    const userEmail = req.user.email.toLowerCase();
    const invites = await Invite.find({
      email: userEmail,
      status: 'pending',
      expiresAt: { $gt: new Date() },
    }).populate('tripId', 'title destination startDate endDate coverUrl');

    res.json({
      success: true,
      data: invites,
    });
  } catch (error) {
    next(error);
  }
};
