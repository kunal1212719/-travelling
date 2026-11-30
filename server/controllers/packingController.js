import { PackingItem } from '../models/PackingItem.js';

// @desc    Get packing items for a trip
// @route   GET /api/trips/:id/packing
export const getPackingItems = async (req, res, next) => {
  try {
    const tripId = req.trip._id;
    const items = await PackingItem.find({ tripId }).sort({ createdAt: -1 });

    const totalCount = items.length;
    const packedCount = items.filter((i) => i.isPacked).length;
    const progressPercentage = totalCount > 0 ? Math.round((packedCount / totalCount) * 100) : 0;

    res.json({
      success: true,
      data: items,
      stats: {
        total: totalCount,
        packed: packedCount,
        unpacked: totalCount - packedCount,
        progress: progressPercentage,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add packing item
// @route   POST /api/trips/:id/packing
export const addPackingItem = async (req, res, next) => {
  try {
    const tripId = req.trip._id;
    const { label, category } = req.body;

    if (!label || !label.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Packing item label is required',
      });
    }

    const item = await PackingItem.create({
      tripId,
      label: label.trim(),
      category: category ? category.trim() : 'General',
      isPacked: false,
    });

    res.status(201).json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update packing item (e.g. toggle isPacked or update label)
// @route   PUT /api/trips/:id/packing/:itemId
export const updatePackingItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const tripId = req.trip._id;
    const { label, isPacked, category } = req.body;

    const item = await PackingItem.findOne({ _id: itemId, tripId });
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Packing item not found',
      });
    }

    if (label !== undefined) item.label = label.trim();
    if (isPacked !== undefined) item.isPacked = Boolean(isPacked);
    if (category !== undefined) item.category = category.trim();

    await item.save();

    res.json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete packing item
// @route   DELETE /api/trips/:id/packing/:itemId
export const deletePackingItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const tripId = req.trip._id;

    const item = await PackingItem.findOneAndDelete({ _id: itemId, tripId });
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Packing item not found',
      });
    }

    res.json({
      success: true,
      message: 'Packing item removed',
    });
  } catch (error) {
    next(error);
  }
};
