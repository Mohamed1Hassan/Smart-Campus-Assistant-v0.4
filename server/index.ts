import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { createServer } from 'http';
import chatRouter from './api/chat.js';
import authRouter from '../src/routes/auth.routes.ts';
import userRouter from '../src/routes/user.routes.ts';
import courseRouter from '../src/routes/course.routes.ts';
import scheduleRouter from '../src/routes/schedule.routes.ts';
import attendanceRouter from '../src/routes/attendance.routes.ts';
import notificationRouter from '../src/routes/notification.routes.ts';
import { SocketService } from '../src/services/socket.service.ts';
import { initializeNotificationController } from '../src/controllers/notification.controller.ts';
import { envConfig } from '../config/environment.ts';

// Load environment variables
dotenv.config();

const app = express();
const PORT = envConfig.server.port;

// Create HTTP server for Socket.io
const httpServer = createServer(app);

// Middleware
app.use(cors({
  origin: envConfig.cors.allowedOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(morgan(envConfig.server.nodeEnv === 'production' ? 'combined' : 'dev'));

// Serve static files from uploads directory
app.use('/uploads', express.static('uploads'));

// Security headers
app.use((req, res, next) => {
  res.header('X-Content-Type-Options', 'nosniff');
  res.header('X-Frame-Options', 'DENY');
  res.header('X-XSS-Protection', '1; mode=block');
  res.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Initialize Socket.io service
const socketService = new SocketService(httpServer);

// Initialize notification controller with socket service
initializeNotificationController(socketService);

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);
app.use('/api/courses', courseRouter);
app.use('/api/schedule', scheduleRouter);
app.use('/api/attendance', attendanceRouter);
app.use('/api/notifications', notificationRouter);
app.use('/api', chatRouter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    ok: true,
    timestamp: new Date().toISOString(),
    environment: envConfig.server.nodeEnv,
    version: '1.0.0'
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Smart Campus Assistant API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      courses: '/api/courses',
      schedule: '/api/schedule',
      attendance: '/api/attendance',
      notifications: '/api/notifications',
      chat: '/api',
      health: '/health'
    },
    documentation: 'https://github.com/your-repo/docs'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    path: req.originalUrl,
    method: req.method
  });
});

// Global error handler
app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Global error handler:', error);
  
  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Internal server error',
    ...(envConfig.server.nodeEnv === 'development' && { stack: error.stack })
  });
});

// Start server
httpServer.listen(PORT, () => {
  console.log(`🚀 Smart Campus Assistant API server listening on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${envConfig.server.nodeEnv}`);
  console.log(`🔐 JWT Secret configured: ${envConfig.jwt.secret ? 'Yes' : 'No'}`);
  console.log(`🌐 CORS Origins: ${envConfig.cors.allowedOrigins.join(', ')}`);
  console.log(`🔌 Socket.io server initialized`);
  console.log(`📝 Available endpoints:`);
  console.log(`   - Authentication: http://localhost:${PORT}/api/auth`);
  console.log(`   - User Management: http://localhost:${PORT}/api/users`);
  console.log(`   - Course Management: http://localhost:${PORT}/api/courses`);
  console.log(`   - Schedule Management: http://localhost:${PORT}/api/schedule`);
  console.log(`   - Attendance Management: http://localhost:${PORT}/api/attendance`);
  console.log(`   - Notification Management: http://localhost:${PORT}/api/notifications`);
  console.log(`   - Chat API: http://localhost:${PORT}/api`);
  console.log(`   - Health Check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  socketService.shutdown();
  httpServer.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  socketService.shutdown();
  httpServer.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

export default app;
