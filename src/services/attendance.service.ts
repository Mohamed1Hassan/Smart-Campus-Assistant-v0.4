import { PrismaClient } from '../generated/prisma';
import { QRService } from './qr.service';
import { AttendanceStatsService } from './attendanceStats.service';

const prisma = new PrismaClient();

export interface StartAttendanceSessionRequest {
  courseId: number;
  professorId: number;
  title: string;
  description?: string;
  durationMinutes?: number; // Default 15 minutes
}

export interface MarkAttendanceRequest {
  sessionId: string;
  studentId: number;
  status?: 'PRESENT' | 'LATE' | 'EXCUSED';
}

export interface AttendanceSessionResponse {
  sessionId: string;
  qrCodeDataUrl: string;
  expiresAt: Date;
  courseId: number;
  title: string;
  description?: string;
}

export interface AttendanceRecordResponse {
  id: number;
  studentId: number;
  courseId: number;
  status: string;
  markedAt: Date;
  qrCode: {
    sessionId: string;
    title: string;
  };
}

export class AttendanceService {
  /**
   * Start a new attendance session (Professor only)
   */
  static async startAttendanceSession(
    request: StartAttendanceSessionRequest
  ): Promise<AttendanceSessionResponse> {
    try {
      // Validate course exists and professor has access
      const course = await prisma.course.findFirst({
        where: {
          id: request.courseId,
          professorId: request.professorId,
          isActive: true,
        },
      });

      if (!course) {
        throw new Error('Course not found or access denied');
      }

      // Generate session ID
      const sessionId = QRService.generateSessionId();

      // Calculate expiration time (default 15 minutes)
      const durationMinutes = request.durationMinutes || 15;
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + durationMinutes);

      // Create QR code data
      const qrCodeData = await QRService.createQRCodeData({
        sessionId,
        courseId: request.courseId,
        professorId: request.professorId,
        title: request.title,
        description: request.description,
        expiresAt,
      });

      return {
        sessionId: qrCodeData.sessionId,
        qrCodeDataUrl: qrCodeData.qrCodeDataUrl,
        expiresAt: qrCodeData.expiresAt,
        courseId: qrCodeData.courseId,
        title: qrCodeData.title,
        description: request.description,
      };
    } catch (error) {
      console.error('Error starting attendance session:', error);
      throw new Error('Failed to start attendance session');
    }
  }

  /**
   * Mark attendance for a student
   */
  static async markAttendance(
    request: MarkAttendanceRequest
  ): Promise<AttendanceRecordResponse> {
    try {
      // Validate QR code session
      const validation = await QRService.validateQRCodeSession(request.sessionId);
      if (!validation.isValid) {
        throw new Error(validation.error || 'Invalid QR code session');
      }

      const qrCode = validation.qrCode!;

      // Check if student is enrolled in the course
      const enrollment = await prisma.courseEnrollment.findFirst({
        where: {
          studentId: request.studentId,
          courseId: qrCode.courseId,
          status: 'ACTIVE',
        },
      });

      if (!enrollment) {
        throw new Error('Student is not enrolled in this course');
      }

      // Check if student has already marked attendance for this session
      const existingRecord = await prisma.attendanceRecord.findUnique({
        where: {
          studentId_qrCodeId: {
            studentId: request.studentId,
            qrCodeId: qrCode.id,
          },
        },
      });

      if (existingRecord) {
        throw new Error('Attendance already marked for this session');
      }

      // Create attendance record
      const attendanceRecord = await prisma.attendanceRecord.create({
        data: {
          studentId: request.studentId,
          courseId: qrCode.courseId,
          qrCodeId: qrCode.id,
          status: request.status || 'PRESENT',
        },
        include: {
          qrCode: true,
        },
      });

      return {
        id: attendanceRecord.id,
        studentId: attendanceRecord.studentId,
        courseId: attendanceRecord.courseId,
        status: attendanceRecord.status,
        markedAt: attendanceRecord.markedAt,
        qrCode: {
          sessionId: attendanceRecord.qrCode.sessionId,
          title: attendanceRecord.qrCode.title,
        },
      };
    } catch (error) {
      console.error('Error marking attendance:', error);
      throw new Error('Failed to mark attendance');
    }
  }

  /**
   * Get attendance records for a student
   */
  static async getStudentAttendanceRecords(
    studentId: number,
    courseId?: number
  ): Promise<AttendanceRecordResponse[]> {
    try {
      const whereClause: any = { studentId };
      if (courseId) {
        whereClause.courseId = courseId;
      }

      const records = await prisma.attendanceRecord.findMany({
        where: whereClause,
        include: {
          qrCode: true,
          course: true,
        },
        orderBy: {
          markedAt: 'desc',
        },
      });

      return records.map(record => ({
        id: record.id,
        studentId: record.studentId,
        courseId: record.courseId,
        status: record.status,
        markedAt: record.markedAt,
        qrCode: {
          sessionId: record.qrCode.sessionId,
          title: record.qrCode.title,
        },
      }));
    } catch (error) {
      console.error('Error getting student attendance records:', error);
      throw new Error('Failed to get attendance records');
    }
  }

  /**
   * Get attendance records for a course (Professor view)
   */
  static async getCourseAttendanceRecords(
    courseId: number,
    professorId: number
  ): Promise<{
    courseId: number;
    courseName: string;
    courseCode: string;
    sessions: Array<{
      sessionId: string;
      title: string;
      createdAt: Date;
      expiresAt: Date;
      isActive: boolean;
      attendanceRecords: AttendanceRecordResponse[];
    }>;
  }> {
    try {
      // Validate course access
      const course = await prisma.course.findFirst({
        where: {
          id: courseId,
          professorId,
          isActive: true,
        },
      });

      if (!course) {
        throw new Error('Course not found or access denied');
      }

      // Get all QR code sessions for this course
      const qrSessions = await prisma.qRCode.findMany({
        where: { courseId },
        include: {
          attendanceRecords: {
            include: {
              student: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      const sessions = qrSessions.map(session => ({
        sessionId: session.sessionId,
        title: session.title,
        createdAt: session.createdAt,
        expiresAt: session.expiresAt,
        isActive: session.isActive,
        attendanceRecords: session.attendanceRecords.map(record => ({
          id: record.id,
          studentId: record.studentId,
          courseId: record.courseId,
          status: record.status,
          markedAt: record.markedAt,
          qrCode: {
            sessionId: session.sessionId,
            title: session.title,
          },
        })),
      }));

      return {
        courseId: course.id,
        courseName: course.courseName,
        courseCode: course.courseCode,
        sessions,
      };
    } catch (error) {
      console.error('Error getting course attendance records:', error);
      throw new Error('Failed to get course attendance records');
    }
  }

  /**
   * Get attendance statistics for a student
   */
  static async getStudentAttendanceStats(
    studentId: number,
    courseId?: number
  ) {
    try {
      if (courseId) {
        return await AttendanceStatsService.getStudentCourseAttendanceStats(
          studentId,
          courseId
        );
      } else {
        return await AttendanceStatsService.getStudentAttendanceOverview(
          studentId
        );
      }
    } catch (error) {
      console.error('Error getting student attendance stats:', error);
      throw new Error('Failed to get attendance statistics');
    }
  }

  /**
   * Get attendance statistics for a course (Professor view)
   */
  static async getCourseAttendanceStats(courseId: number, professorId: number) {
    try {
      // Validate course access
      const course = await prisma.course.findFirst({
        where: {
          id: courseId,
          professorId,
          isActive: true,
        },
      });

      if (!course) {
        throw new Error('Course not found or access denied');
      }

      return await AttendanceStatsService.getCourseAttendanceStats(courseId);
    } catch (error) {
      console.error('Error getting course attendance stats:', error);
      throw new Error('Failed to get course attendance statistics');
    }
  }

  /**
   * End attendance session (Professor only)
   */
  static async endAttendanceSession(
    sessionId: string,
    professorId: number
  ): Promise<boolean> {
    try {
      // Validate session exists and professor has access
      const qrCode = await prisma.qRCode.findFirst({
        where: {
          sessionId,
          professorId,
        },
      });

      if (!qrCode) {
        throw new Error('Session not found or access denied');
      }

      // Deactivate the session
      return await QRService.deactivateQRCodeSession(sessionId);
    } catch (error) {
      console.error('Error ending attendance session:', error);
      throw new Error('Failed to end attendance session');
    }
  }

  /**
   * Get QR code for a session
   */
  static async getQRCodeForSession(sessionId: string) {
    try {
      const qrCode = await QRService.getQRCodeSession(sessionId);
      if (!qrCode) {
        throw new Error('QR code session not found');
      }

      const qrCodeDataUrl = await QRService.generateQRCodeDataUrl(sessionId);

      return {
        sessionId: qrCode.sessionId,
        qrCodeDataUrl,
        title: qrCode.title,
        description: qrCode.description,
        expiresAt: qrCode.expiresAt,
        isActive: qrCode.isActive,
        courseId: qrCode.courseId,
        courseName: qrCode.course.courseName,
        courseCode: qrCode.course.courseCode,
      };
    } catch (error) {
      console.error('Error getting QR code for session:', error);
      throw new Error('Failed to get QR code for session');
    }
  }

  /**
   * Get active attendance sessions for a course
   */
  static async getActiveAttendanceSessions(courseId: number, professorId: number) {
    try {
      // Validate course access
      const course = await prisma.course.findFirst({
        where: {
          id: courseId,
          professorId,
          isActive: true,
        },
      });

      if (!course) {
        throw new Error('Course not found or access denied');
      }

      return await QRService.getActiveQRCodesForCourse(courseId);
    } catch (error) {
      console.error('Error getting active attendance sessions:', error);
      throw new Error('Failed to get active attendance sessions');
    }
  }
}
