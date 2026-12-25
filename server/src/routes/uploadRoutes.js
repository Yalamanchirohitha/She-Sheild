import { Router } from 'express';
import { serveEvidenceImage } from '../controllers/uploadController.js';
import { verifyJWT } from '../middleware/auth.js';

const router = Router();

router.get('/:filename', verifyJWT, serveEvidenceImage);

export default router;
