import { Router } from 'express';
import { getConversation } from '../controllers/messages.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/:userId', requireAuth, getConversation);

export default router;
