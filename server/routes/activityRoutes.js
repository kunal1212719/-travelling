import express from 'express';
import { updateActivity, deleteActivity } from '../controllers/activityController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Individual activity endpoints
router.put('/:id', protect, updateActivity);
router.delete('/:id', protect, deleteActivity);

export default router;
