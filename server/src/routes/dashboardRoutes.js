import { Router } from 'express';
import {
  getPublicStats,
  getStaffDashboard,
  getStudentDashboard,
} from '../controllers/dashboardController.js';
import { requireRole, verifyJWT } from '../middleware/auth.js';

const router = Router();

router.get('/public', getPublicStats);
router.get('/student', verifyJWT, requireRole('student'), getStudentDashboard);
router.get(
  '/staff',
  verifyJWT,
  requireRole('admin', 'security', 'counselor'),
  getStaffDashboard
);

export default router;
