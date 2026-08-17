import { Router, RequestHandler } from 'express';
import { getIncomingLinkRequests, approveLinkRequest, rejectLinkRequest } from '../controllers/parentLink.controller';
import { authenticate, requireRole } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);
router.use(requireRole('STUDENT'));

// Parent link request management for students
router.get('/parent-requests', getIncomingLinkRequests as RequestHandler);
router.post('/parent-requests/:requestId/approve', approveLinkRequest as RequestHandler);
router.post('/parent-requests/:requestId/reject', rejectLinkRequest as RequestHandler);

export default router;
