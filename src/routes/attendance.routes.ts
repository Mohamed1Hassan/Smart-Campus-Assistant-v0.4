import { Router } from 'express';
import { AttendanceController } from '../controllers/attendance.controller.ts';
import { authenticateToken } from '../middleware/auth.middleware.ts';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

/**
 * @route POST /api/attendance/start-session
 * @desc Start a new attendance session (Professor only)
 * @access Private (Professor)
 * @body { courseId: number, title: string, description?: string, durationMinutes?: number }
 */
router.post('/start-session', AttendanceController.startAttendanceSession);

/**
 * @route POST /api/attendance/mark
 * @desc Mark attendance for a student
 * @access Private (Student)
 * @body { sessionId: string, status?: 'PRESENT' | 'LATE' | 'EXCUSED' }
 */
router.post('/mark', AttendanceController.markAttendance);

/**
 * @route GET /api/attendance/records
 * @desc Get attendance records
 * @access Private (Student/Professor)
 * @query { courseId?: number } - Optional course filter for students, required for professors
 */
router.get('/records', AttendanceController.getAttendanceRecords);

/**
 * @route GET /api/attendance/stats
 * @desc Get attendance statistics
 * @access Private (Student/Professor)
 * @query { courseId?: number } - Optional course filter for students, required for professors
 */
router.get('/stats', AttendanceController.getAttendanceStats);

/**
 * @route GET /api/attendance/qr/:sessionId
 * @desc Get QR code for a specific session
 * @access Private
 * @params { sessionId: string }
 */
router.get('/qr/:sessionId', AttendanceController.getQRCodeForSession);

/**
 * @route POST /api/attendance/end-session/:sessionId
 * @desc End an attendance session (Professor only)
 * @access Private (Professor)
 * @params { sessionId: string }
 */
router.post('/end-session/:sessionId', AttendanceController.endAttendanceSession);

/**
 * @route GET /api/attendance/active-sessions/:courseId
 * @desc Get active attendance sessions for a course (Professor only)
 * @access Private (Professor)
 * @params { courseId: number }
 */
router.get('/active-sessions/:courseId', AttendanceController.getActiveAttendanceSessions);

/**
 * @route POST /api/attendance/validate-qr
 * @desc Validate a QR code session
 * @access Private
 * @body { sessionId: string }
 */
router.post('/validate-qr', AttendanceController.validateQRCodeSession);

/**
 * @route GET /api/attendance/trends/:studentId/:courseId
 * @desc Get attendance trends for a student in a course
 * @access Private (Student can only access their own data, Professor can access any)
 * @params { studentId: number, courseId: number }
 * @query { days?: number } - Number of days to look back (default: 30)
 */
router.get('/trends/:studentId/:courseId', AttendanceController.getAttendanceTrends);

/**
 * @route GET /api/attendance/qr-history/:courseId
 * @desc Get QR code history for a course (Professor only)
 * @access Private (Professor)
 * @params { courseId: number }
 * @query { limit?: number } - Number of records to return (default: 10)
 */
router.get('/qr-history/:courseId', AttendanceController.getQRCodeHistory);

export default router;
