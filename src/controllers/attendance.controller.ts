import { Request, Response } from 'express';
import { AttendanceService } from '../services/attendance.service';
import { QRService } from '../services/qr.service';
import { AttendanceStatsService } from '../services/attendanceStats.service';

export class AttendanceController {
  /**
   * Start attendance session (Professor only)
   * POST /api/attendance/start-session
   */
  static async startAttendanceSession(req: Request, res: Response) {
    try {
      const { courseId, title, description, durationMinutes } = req.body;
      const professorId = (req as any).user.id;

      // Validate required fields
      if (!courseId || !title) {
        return res.status(400).json({
          success: false,
          message: 'Course ID and title are required',
        });
      }

      const result = await AttendanceService.startAttendanceSession({
        courseId: parseInt(courseId),
        professorId,
        title,
        description,
        durationMinutes: durationMinutes ? parseInt(durationMinutes) : undefined,
      });

      res.status(201).json({
        success: true,
        message: 'Attendance session started successfully',
        data: result,
      });
    } catch (error: any) {
      console.error('Error starting attendance session:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to start attendance session',
      });
    }
  }

  /**
   * Mark attendance (Student)
   * POST /api/attendance/mark
   */
  static async markAttendance(req: Request, res: Response) {
    try {
      const { sessionId, status } = req.body;
      const studentId = (req as any).user.id;

      // Validate required fields
      if (!sessionId) {
        return res.status(400).json({
          success: false,
          message: 'Session ID is required',
        });
      }

      const result = await AttendanceService.markAttendance({
        sessionId,
        studentId,
        status,
      });

      res.status(200).json({
        success: true,
        message: 'Attendance marked successfully',
        data: result,
      });
    } catch (error: any) {
      console.error('Error marking attendance:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to mark attendance',
      });
    }
  }

  /**
   * Get attendance records
   * GET /api/attendance/records
   */
  static async getAttendanceRecords(req: Request, res: Response) {
    try {
      const { courseId } = req.query;
      const userId = (req as any).user.id;
      const userRole = (req as any).user.role;

      let result;

      if (userRole === 'STUDENT') {
        result = await AttendanceService.getStudentAttendanceRecords(
          userId,
          courseId ? parseInt(courseId as string) : undefined
        );
      } else if (userRole === 'PROFESSOR') {
        if (!courseId) {
          return res.status(400).json({
            success: false,
            message: 'Course ID is required for professor requests',
          });
        }
        result = await AttendanceService.getCourseAttendanceRecords(
          parseInt(courseId as string),
          userId
        );
      } else {
        return res.status(403).json({
          success: false,
          message: 'Access denied',
        });
      }

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      console.error('Error getting attendance records:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to get attendance records',
      });
    }
  }

  /**
   * Get attendance statistics
   * GET /api/attendance/stats
   */
  static async getAttendanceStats(req: Request, res: Response) {
    try {
      const { courseId } = req.query;
      const userId = (req as any).user.id;
      const userRole = (req as any).user.role;

      let result;

      if (userRole === 'STUDENT') {
        result = await AttendanceService.getStudentAttendanceStats(
          userId,
          courseId ? parseInt(courseId as string) : undefined
        );
      } else if (userRole === 'PROFESSOR') {
        if (!courseId) {
          return res.status(400).json({
            success: false,
            message: 'Course ID is required for professor requests',
          });
        }
        result = await AttendanceService.getCourseAttendanceStats(
          parseInt(courseId as string),
          userId
        );
      } else {
        return res.status(403).json({
          success: false,
          message: 'Access denied',
        });
      }

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      console.error('Error getting attendance stats:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to get attendance statistics',
      });
    }
  }

  /**
   * Get QR code for session
   * GET /api/attendance/qr/:sessionId
   */
  static async getQRCodeForSession(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;

      if (!sessionId) {
        return res.status(400).json({
          success: false,
          message: 'Session ID is required',
        });
      }

      const result = await AttendanceService.getQRCodeForSession(sessionId);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      console.error('Error getting QR code for session:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to get QR code for session',
      });
    }
  }

  /**
   * End attendance session (Professor only)
   * POST /api/attendance/end-session/:sessionId
   */
  static async endAttendanceSession(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;
      const professorId = (req as any).user.id;

      if (!sessionId) {
        return res.status(400).json({
          success: false,
          message: 'Session ID is required',
        });
      }

      const result = await AttendanceService.endAttendanceSession(
        sessionId,
        professorId
      );

      if (result) {
        res.status(200).json({
          success: true,
          message: 'Attendance session ended successfully',
        });
      } else {
        res.status(500).json({
          success: false,
          message: 'Failed to end attendance session',
        });
      }
    } catch (error: any) {
      console.error('Error ending attendance session:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to end attendance session',
      });
    }
  }

  /**
   * Get active attendance sessions for a course (Professor only)
   * GET /api/attendance/active-sessions/:courseId
   */
  static async getActiveAttendanceSessions(req: Request, res: Response) {
    try {
      const { courseId } = req.params;
      const professorId = (req as any).user.id;

      if (!courseId) {
        return res.status(400).json({
          success: false,
          message: 'Course ID is required',
        });
      }

      const result = await AttendanceService.getActiveAttendanceSessions(
        parseInt(courseId),
        professorId
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      console.error('Error getting active attendance sessions:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to get active attendance sessions',
      });
    }
  }

  /**
   * Validate QR code session
   * POST /api/attendance/validate-qr
   */
  static async validateQRCodeSession(req: Request, res: Response) {
    try {
      const { sessionId } = req.body;

      if (!sessionId) {
        return res.status(400).json({
          success: false,
          message: 'Session ID is required',
        });
      }

      const result = await QRService.validateQRCodeSession(sessionId);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      console.error('Error validating QR code session:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to validate QR code session',
      });
    }
  }

  /**
   * Get attendance trends for a student
   * GET /api/attendance/trends/:studentId/:courseId
   */
  static async getAttendanceTrends(req: Request, res: Response) {
    try {
      const { studentId, courseId } = req.params;
      const { days = 30 } = req.query;
      const userId = (req as any).user.id;
      const userRole = (req as any).user.role;

      // Check if user has access to this data
      if (userRole === 'STUDENT' && parseInt(studentId) !== userId) {
        return res.status(403).json({
          success: false,
          message: 'Access denied',
        });
      }

      const result = await AttendanceStatsService.getAttendanceTrends(
        parseInt(studentId),
        parseInt(courseId),
        parseInt(days as string)
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      console.error('Error getting attendance trends:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to get attendance trends',
      });
    }
  }

  /**
   * Get QR code history for a course (Professor only)
   * GET /api/attendance/qr-history/:courseId
   */
  static async getQRCodeHistory(req: Request, res: Response) {
    try {
      const { courseId } = req.params;
      const { limit = 10 } = req.query;
      const professorId = (req as any).user.id;

      // Validate course access
      const { PrismaClient } = require('../generated/prisma');
      const prisma = new PrismaClient();
      
      const course = await prisma.course.findFirst({
        where: {
          id: parseInt(courseId),
          professorId,
          isActive: true,
        },
      });

      if (!course) {
        return res.status(403).json({
          success: false,
          message: 'Course not found or access denied',
        });
      }

      const result = await QRService.getQRCodeHistoryForCourse(
        parseInt(courseId),
        parseInt(limit as string)
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      console.error('Error getting QR code history:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to get QR code history',
      });
    }
  }
}
