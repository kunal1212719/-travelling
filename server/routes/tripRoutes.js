import express from 'express';
import {
  getMyTrips,
  createTrip,
  getTripById,
  updateTrip,
  deleteTrip,
} from '../controllers/tripController.js';
import {
  addActivity,
  reorderActivities,
} from '../controllers/activityController.js';
import {
  createInvite,
  getTripInvites,
} from '../controllers/inviteController.js';
import { togglePublicShare } from '../controllers/publicController.js';
import { getTripBudget } from '../controllers/budgetController.js';
import {
  getPackingItems,
  addPackingItem,
  updatePackingItem,
  deletePackingItem,
} from '../controllers/packingController.js';
import { exportItineraryPdf } from '../controllers/pdfController.js';
import { protect } from '../middleware/auth.js';
import { requireTripRole } from '../middleware/tripAuth.js';

const router = express.Router();

// Trip Collection
router.route('/')
  .get(protect, getMyTrips)
  .post(protect, createTrip);

// Single Trip
router.route('/:id')
  .get(protect, requireTripRole(['owner', 'editor', 'viewer']), getTripById)
  .put(protect, requireTripRole(['owner', 'editor']), updateTrip)
  .delete(protect, requireTripRole(['owner']), deleteTrip);

// Trip Activities
router.post('/:id/activities', protect, requireTripRole(['owner', 'editor']), addActivity);
router.patch('/:id/activities/reorder', protect, requireTripRole(['owner', 'editor']), reorderActivities);

// Trip Collaborator Invites
router.post('/:id/invites', protect, requireTripRole(['owner']), createInvite);
router.get('/:id/invites', protect, requireTripRole(['owner', 'editor']), getTripInvites);

// Public Sharing Toggle
router.patch('/:id/share', protect, requireTripRole(['owner']), togglePublicShare);

// Trip Budget Breakdown
router.get('/:id/budget', protect, requireTripRole(['owner', 'editor', 'viewer']), getTripBudget);

// Trip Packing Checklist
router.route('/:id/packing')
  .get(protect, requireTripRole(['owner', 'editor', 'viewer']), getPackingItems)
  .post(protect, requireTripRole(['owner', 'editor']), addPackingItem);

router.route('/:id/packing/:itemId')
  .put(protect, requireTripRole(['owner', 'editor']), updatePackingItem)
  .delete(protect, requireTripRole(['owner', 'editor']), deletePackingItem);

// PDF Export Stream
router.get('/:id/itinerary.pdf', protect, requireTripRole(['owner', 'editor', 'viewer']), exportItineraryPdf);

export default router;
