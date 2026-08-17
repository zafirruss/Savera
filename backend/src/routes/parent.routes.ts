import { Router, RequestHandler } from 'express';
import { getLinkedStudents, getStudentDashboard } from '../controllers/parent.controller';
import { requestLinkToStudent, getSentLinkRequests } from '../controllers/parentLink.controller';
import { authenticate, requireRole } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);
router.use(requireRole('PARENT', 'ADMIN'));

// Existing
router.get('/students', getLinkedStudents as RequestHandler);
router.get('/students/:studentId/dashboard', getStudentDashboard as RequestHandler);

// New: parent link request system
router.post('/request-link', requestLinkToStudent as RequestHandler);
router.get('/link-requests', getSentLinkRequests as RequestHandler);

export default router;
