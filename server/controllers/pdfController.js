import { Activity } from '../models/Activity.js';
import { PackingItem } from '../models/PackingItem.js';
import { generateTripPdf } from '../services/pdfService.js';

// @desc    Export trip itinerary as PDF stream
// @route   GET /api/trips/:id/itinerary.pdf
export const exportItineraryPdf = async (req, res, next) => {
  try {
    const trip = req.trip;
    const activities = await Activity.find({ tripId: trip._id }).sort({ dayNumber: 1, order: 1 });
    const packingItems = await PackingItem.find({ tripId: trip._id }).sort({ isPacked: -1, createdAt: 1 });

    const safeFilename = trip.title.replace(/[^a-zA-Z0-9_-]/g, '_');

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}-Itinerary.pdf"`);

    await generateTripPdf(trip, activities, packingItems, res);
  } catch (error) {
    console.error('[PDF Export Error]', error);
    if (!res.headersSent) {
      next(error);
    }
  }
};
