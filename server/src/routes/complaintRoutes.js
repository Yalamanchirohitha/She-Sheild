import { Router } from 'express';
import {
  createComplaint,
  getComplaint,
  listComplaints,
  updateComplaint,
} from '../controllers/complaintController.js';
import { requireRole, verifyJWT } from '../middleware/auth.js';
import { uploadEvidence } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import {
  createComplaintSchema,
  updateComplaintSchema,
} from '../validators/appValidators.js';

const router = Router();

router.use(verifyJWT);

router.get('/', listComplaints);
router.post(
  '/',
  requireRole('student'),
  uploadEvidence.array('images', 5),
  validate(createComplaintSchema),
  createComplaint
);
router.get('/:id', getComplaint);
router.patch(
  '/:id',
  requireRole('admin', 'security', 'counselor'),
  validate(updateComplaintSchema),
  updateComplaint
);

export default router;
