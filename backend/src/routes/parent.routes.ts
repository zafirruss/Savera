import { Router, RequestHandler } from 'express';
import { getLinkedStudents, getStudentDashboard } from '../controllers/parent.controller';
import { requestLinkToStudent, getSentLinkRequests, findStudentByCode, requestLinkByCode } from '../controllers/parentLink.controller';
import { authenticate, requireRole } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);
router.use(requireRole('PARENT', 'ADMIN'));

// Data anak yang sudah terhubung
router.get('/students', getLinkedStudents as RequestHandler);
router.get('/students/:studentId/dashboard', getStudentDashboard as RequestHandler);

// Sistem pencarian anak via kode unik (SVR-XXXXX)
router.get('/find-student/:code', findStudentByCode as RequestHandler);
router.post('/request-link-by-code', requestLinkByCode as RequestHandler);

// Sistem lama via email (tetap tersedia sebagai fallback)
router.post('/request-link', requestLinkToStudent as RequestHandler);
router.get('/link-requests', getSentLinkRequests as RequestHandler);

export default router;
