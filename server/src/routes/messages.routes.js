import { Router } from 'express';
import { getConversation, getGeneralMessages } from '../controllers/messages.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// /general tiene que ir ANTES que /:userId, si no "general" se tomaría como un id
router.get('/general', requireAuth, getGeneralMessages);
router.get('/:userId', requireAuth, getConversation);

export default router;
