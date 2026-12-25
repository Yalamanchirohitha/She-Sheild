import { Router } from 'express';
import {
  addTrustedContact,
  changeMyPassword,
  createStaffUser,
  deleteTrustedContact,
  getTrustedContacts,
  listAssignableStaff,
  listUsers,
  updateMyProfile,
  updateTrustedContact,
  updateUserStatus,
} from '../controllers/userController.js';
import { requireRole, verifyJWT } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  changePasswordSchema,
  createStaffSchema,
  trustedContactSchema,
  updateProfileSchema,
  updateUserStatusSchema,
} from '../validators/authValidators.js';

const router = Router();

router.use(verifyJWT);

router.put('/me', validate(updateProfileSchema), updateMyProfile);
router.put('/me/password', validate(changePasswordSchema), changeMyPassword);

router.get('/me/trusted-contacts', getTrustedContacts);
router.post('/me/trusted-contacts', validate(trustedContactSchema), addTrustedContact);
router.put('/me/trusted-contacts/:contactId', validate(trustedContactSchema), updateTrustedContact);
router.delete('/me/trusted-contacts/:contactId', deleteTrustedContact);

router.get('/staff-list', requireRole('admin', 'security', 'counselor'), listAssignableStaff);
router.get('/', requireRole('admin'), listUsers);
router.post('/staff', requireRole('admin'), validate(createStaffSchema), createStaffUser);
router.patch('/:id', requireRole('admin'), validate(updateUserStatusSchema), updateUserStatus);

export default router;
