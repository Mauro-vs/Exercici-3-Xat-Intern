import { Router } from 'express';
import { serveFile, uploadFile } from '../controllers/uploads.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadSingleFile } from '../middleware/upload.js';

const router = Router();

router.post('/', requireAuth, uploadSingleFile, uploadFile);
// Público para que funcione en <img src>. Los nombres son uuid, imposibles de adivinar.
router.get('/:file', serveFile);

export default router;
