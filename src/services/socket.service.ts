import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { Socket } from 'socket.io';
import { PrismaClient } from '../generated/prisma/index.js';
import {
  SocketNotificationData,
  NotificationType,
  NotificationCategory,
  NotificationMetadata,
} from '../types/notification.types.ts';

const prisma = new PrismaClient();

interface AuthenticatedSocket extends Socket {
  userId?: number;
  userRole?: string;
}

export class SocketService {
  private io: SocketIOServer;
  private connectedUsers: Map<number, string> = new Map(); // userId -> socketId

  constructor(httpServer: HTTPServer) {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: process.env.CORS_ORIGIN || "http://localhost:3000",
        methods: ["GET", "POST"],
        credentials: true,
      },
      transports: ['websocket', 'polling'],
    });

    this.setupSocketHandlers();
  }

  /**
   * Setup Socket.io event handlers
   */
  private setupSocketHandlers(): void {
    this.io.on('connection', (socket: AuthenticatedSocket) => {
      console.log(`Socket connected: ${socket.id}`);

      // Handle user authentication
      socket.on('authenticate', async (data: { token: string }) => {
        try {
          const user = await this.authenticateUser(data.token);
          if (user) {
            socket.userId = user.id;
            socket.userRole = user.role;
            this.connectedUsers.set(user.id, socket.id);
            
            // Join user-specific room
            socket.join(`user_${user.id}`);
            
            // Join role-specific room
            socket.join(`role_${user.role}`);
            
            socket.emit('authenticated', { 
              success: true, 
              userId: user.id,
              userRole: user.role 
            });
            
            console.log(`User ${user.id} authenticated via socket ${socket.id}`);
          } else {
            socket.emit('authentication_error', { message: 'Invalid token' });
          }
        } catch (error) {
          console.error('Socket authentication error:', error);
          socket.emit('authentication_error', { message: 'Authentication failed' });
        }
      });

      // Handle user joining course room
      socket.on('join_course', async (data: { courseId: number }) => {
        try {
          if (!socket.userId) {
            socket.emit('error', { message: 'Not authenticated' });
            return;
          }

          // Verify user has access to this course
          const hasAccess = await this.verifyCourseAccess(socket.userId, data.courseId);
          if (hasAccess) {
            socket.join(`course_${data.courseId}`);
            socket.emit('joined_course', { courseId: data.courseId });
            console.log(`User ${socket.userId} joined course ${data.courseId}`);
          } else {
            socket.emit('error', { message: 'Access denied to course' });
          }
        } catch (error) {
          console.error('Error joining course:', error);
          socket.emit('error', { message: 'Failed to join course' });
        }
      });

      // Handle user leaving course room
      socket.on('leave_course', (data: { courseId: number }) => {
        socket.leave(`course_${data.courseId}`);
        socket.emit('left_course', { courseId: data.courseId });
        console.log(`User ${socket.userId} left course ${data.courseId}`);
      });

      // Handle typing indicators
      socket.on('typing_start', (data: { courseId: number, message: string }) => {
        if (socket.userId) {
          socket.to(`course_${data.courseId}`).emit('user_typing', {
            userId: socket.userId,
            message: data.message,
          });
        }
      });

      socket.on('typing_stop', (data: { courseId: number }) => {
        if (socket.userId) {
          socket.to(`course_${data.courseId}`).emit('user_stopped_typing', {
            userId: socket.userId,
          });
        }
      });

      // Handle disconnect
      socket.on('disconnect', () => {
        if (socket.userId) {
          this.connectedUsers.delete(socket.userId);
          console.log(`User ${socket.userId} disconnected from socket ${socket.id}`);
        }
        console.log(`Socket disconnected: ${socket.id}`);
      });

      // Handle ping/pong for connection health
      socket.on('ping', () => {
        socket.emit('pong');
      });
    });
  }

  /**
   * Authenticate user from JWT token
   */
  private async authenticateUser(token: string): Promise<{ id: number; role: string } | null> {
    try {
      // This would typically use your JWT verification logic
      // For now, we'll use a simple approach
      const jwt = require('jsonwebtoken');
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: { id: true, role: true },
      });

      return user;
    } catch (error) {
      console.error('Token verification failed:', error);
      return null;
    }
  }

  /**
   * Verify if user has access to a course
   */
  private async verifyCourseAccess(userId: number, courseId: number): Promise<boolean> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          enrollments: {
            where: { courseId, status: 'ACTIVE' },
          },
          coursesCreated: {
            where: { id: courseId },
          },
        },
      });

      if (!user) return false;

      // Check if user is enrolled or is the professor
      return user.enrollments.length > 0 || user.coursesCreated.length > 0;
    } catch (error) {
      console.error('Error verifying course access:', error);
      return false;
    }
  }

  /**
   * Send notification to a specific user
   */
  public sendNotificationToUser(userId: number, notification: SocketNotificationData): void {
    const socketId = this.connectedUsers.get(userId);
    if (socketId) {
      this.io.to(socketId).emit('notification', notification);
      console.log(`Notification sent to user ${userId} via socket ${socketId}`);
    } else {
      console.log(`User ${userId} is not connected`);
    }
  }

  /**
   * Send notification to all users in a course
   */
  public sendNotificationToCourse(courseId: number, notification: SocketNotificationData): void {
    this.io.to(`course_${courseId}`).emit('course_notification', {
      ...notification,
      courseId,
    });
    console.log(`Course notification sent to course ${courseId}`);
  }

  /**
   * Send notification to all users with a specific role
   */
  public sendNotificationToRole(role: string, notification: SocketNotificationData): void {
    this.io.to(`role_${role}`).emit('role_notification', {
      ...notification,
      role,
    });
    console.log(`Role notification sent to ${role} users`);
  }

  /**
   * Send notification to all connected users
   */
  public sendNotificationToAll(notification: SocketNotificationData): void {
    this.io.emit('global_notification', notification);
    console.log('Global notification sent to all connected users');
  }

  /**
   * Send attendance session started notification
   */
  public sendAttendanceSessionStarted(
    courseId: number,
    sessionId: string,
    title: string,
    expiresAt: Date
  ): void {
    const notification: SocketNotificationData = {
      id: 0, // Will be set by the notification service
      title: 'Attendance Session Started',
      message: `New attendance session: ${title}`,
      type: NotificationType.INFO,
      category: NotificationCategory.ATTENDANCE,
      metadata: {
        courseId,
        attendanceSessionId: sessionId,
        expiresAt: expiresAt.toISOString(),
        actionUrl: `/attendance/scan/${sessionId}`,
      },
      createdAt: new Date(),
    };

    this.sendNotificationToCourse(courseId, notification);
  }

  /**
   * Send exam reminder notification
   */
  public sendExamReminder(
    userId: number,
    examTitle: string,
    courseName: string,
    examDate: Date
  ): void {
    const notification: SocketNotificationData = {
      id: 0,
      title: 'Exam Reminder',
      message: `Upcoming exam: ${examTitle} in ${courseName}`,
      type: NotificationType.WARNING,
      category: NotificationCategory.EXAM,
      metadata: {
        examTitle,
        courseName,
        examDate: examDate.toISOString(),
        priority: 'HIGH',
      },
      createdAt: new Date(),
    };

    this.sendNotificationToUser(userId, notification);
  }

  /**
   * Send assignment deadline notification
   */
  public sendAssignmentDeadline(
    userId: number,
    assignmentTitle: string,
    courseName: string,
    dueDate: Date
  ): void {
    const notification: SocketNotificationData = {
      id: 0,
      title: 'Assignment Deadline',
      message: `Assignment due soon: ${assignmentTitle} in ${courseName}`,
      type: NotificationType.WARNING,
      category: NotificationCategory.ASSIGNMENT,
      metadata: {
        assignmentTitle,
        courseName,
        dueDate: dueDate.toISOString(),
        priority: 'HIGH',
      },
      createdAt: new Date(),
    };

    this.sendNotificationToUser(userId, notification);
  }

  /**
   * Send system maintenance notification
   */
  public sendSystemMaintenance(
    message: string,
    scheduledTime?: Date
  ): void {
    const notification: SocketNotificationData = {
      id: 0,
      title: 'System Maintenance',
      message,
      type: NotificationType.INFO,
      category: NotificationCategory.SYSTEM,
      metadata: {
        scheduledTime: scheduledTime?.toISOString(),
        priority: 'MEDIUM',
      },
      createdAt: new Date(),
    };

    this.sendNotificationToAll(notification);
  }

  /**
   * Get connected users count
   */
  public getConnectedUsersCount(): number {
    return this.connectedUsers.size;
  }

  /**
   * Get connected users by role
   */
  public getConnectedUsersByRole(): { [role: string]: number } {
    const roleCounts: { [role: string]: number } = {};
    
    this.connectedUsers.forEach((socketId, userId) => {
      const socket = this.io.sockets.sockets.get(socketId) as AuthenticatedSocket;
      if (socket && socket.userRole) {
        roleCounts[socket.userRole] = (roleCounts[socket.userRole] || 0) + 1;
      }
    });

    return roleCounts;
  }

  /**
   * Check if user is connected
   */
  public isUserConnected(userId: number): boolean {
    return this.connectedUsers.has(userId);
  }

  /**
   * Get Socket.IO server instance
   */
  public getIO(): SocketIOServer {
    return this.io;
  }

  /**
   * Gracefully shutdown the socket service
   */
  public shutdown(): void {
    this.io.close();
    console.log('Socket service shutdown');
  }
}
