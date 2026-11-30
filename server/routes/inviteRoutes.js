import express from 'express';
import { acceptInvite, getMyPendingInvites } from '../controllers/inviteController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/my-pending', protect, getMyPendingInvites);
router.post('/:token/accept', protect, acceptInvite);

export default router;
