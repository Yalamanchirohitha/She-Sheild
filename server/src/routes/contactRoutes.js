import { Router } from 'express';
import {
  createContact,
  deleteContact,
  listContacts,
  updateContact,
} from '../controllers/contactController.js';
import { requireRole, verifyJWT } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { emergencyContactSchema } from '../validators/appValidators.js';

const router = Router();

router.use(verifyJWT);
router.get('/', listContacts);
router.post('/', requireRole('admin'), validate(emergencyContactSchema), createContact);
router.put('/:id', requireRole('admin'), validate(emergencyContactSchema), updateContact);
router.delete('/:id', requireRole('admin'), deleteContact);

export default router;
