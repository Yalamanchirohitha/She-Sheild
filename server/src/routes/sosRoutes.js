import { Router } from 'express';
import { listSosAlerts, triggerSos, updateSosAlert } from '../controllers/sosController.js';
import { requireRole, verifyJWT } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { sosLimiter } from '../middleware/rateLimiter.js';
import { triggerSosSchema, updateSosSchema } from '../validators/appValidators.js';

const router = Router();

router.use(verifyJWT);

router.get('/', listSosAlerts);
router.post('/', requireRole('student'), sosLimiter, validate(triggerSosSchema), triggerSos);
router.patch(
  '/:id',
  requireRole('admin', 'security', 'counselor'),
  validate(updateSosSchema),
  updateSosAlert
);

export default router;
