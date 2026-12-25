import { Router } from 'express';
import {
  createResource,
  deleteResource,
  listResources,
  updateResource,
} from '../controllers/resourceController.js';
import { requireRole, verifyJWT } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { safetyResourceSchema } from '../validators/appValidators.js';

const router = Router();

router.use(verifyJWT);
router.get('/', listResources);
router.post('/', requireRole('admin'), validate(safetyResourceSchema), createResource);
router.put('/:id', requireRole('admin'), validate(safetyResourceSchema), updateResource);
router.delete('/:id', requireRole('admin'), deleteResource);

export default router;
