import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Environment configuration
const config = {
  jwt: {
    secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production-make-it-very-long-and-random',
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
  },
  bcrypt: {
    saltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || '12')
  },
  server: {
    port: parseInt(process.env.PORT || '3001'),
    nodeEnv: process.env.NODE_ENV || 'development'
  },
  cors: {
    allowedOrigins: process.env.ALLOWED_ORIGINS?.split(',') || [
      'http://localhost:3000',
      'http://localhost:5173',
      'http://localhost:4173'
    ]
  }
};

// Middleware
app.use(cors({
  origin: config.cors.allowedOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(morgan(config.server.nodeEnv === 'production' ? 'combined' : 'dev'));

// Security headers
app.use((req, res, next) => {
  res.header('X-Content-Type-Options', 'nosniff');
  res.header('X-Frame-Options', 'DENY');
  res.header('X-XSS-Protection', '1; mode=block');
  res.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Health check endpoint
app.get('/api/auth/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Authentication service is healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    config: {
      jwtConfigured: !!config.jwt.secret,
      corsOrigins: config.cors.allowedOrigins,
      environment: config.server.nodeEnv
    }
  });
});

// User registration endpoint
app.post('/api/auth/register', (req, res) => {
  try {
    const { universityId, email, password, role, firstName, lastName } = req.body;
    
    console.log('Registration attempt:', { universityId, email, role, firstName, lastName });
    
    if (!universityId || !email || !password || !role || !firstName || !lastName) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    // Validate university ID format (8 digits)
    if (!/^\d{8}$/.test(universityId)) {
      return res.status(400).json({
        success: false,
        message: 'University ID must be 8 digits'
      });
    }

    // Validate password format (1-9 digits)
    if (!/^[1-9]\d{0,8}$/.test(password)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be 1-9 digits'
      });
    }

    if (!['student', 'professor', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role'
      });
    }

    // Mock user creation (in production, this would save to database)
    const user = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      universityId: universityId,
      email: email.toLowerCase(),
      role,
      firstName,
      lastName,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    console.log('Registration successful for user:', user.universityId);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user,
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
        expiresIn: 900
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: config.server.nodeEnv === 'development' ? error.message : undefined
    });
  }
});

// User login endpoint
app.post('/api/auth/login', (req, res) => {
  try {
    const { universityId, password } = req.body;
    
    console.log('Login attempt:', { universityId, password: password ? '***' : 'missing' });
    
    if (!universityId || !password) {
      return res.status(400).json({
        success: false,
        message: 'University ID and password are required'
      });
    }

    // Validate university ID format (8 digits)
    if (!/^\d{8}$/.test(universityId)) {
      return res.status(400).json({
        success: false,
        message: 'University ID must be 8 digits'
      });
    }

    // Validate password format (1-9 digits)
    if (!/^[1-9]\d{0,8}$/.test(password)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be 1-9 digits'
      });
    }

    // Mock authentication - accept any valid format for testing
    const user = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      universityId: universityId,
      email: `${universityId}@university.edu`,
      role: 'student',
      firstName: 'Test',
      lastName: 'User',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    console.log('Login successful for user:', user.universityId);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user,
        accessToken: 'mock-access-token',
        expiresIn: 900
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: config.server.nodeEnv === 'development' ? error.message : undefined
    });
  }
});

// Get current user endpoint
app.get('/api/auth/me', (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required'
      });
    }

    // Mock user data (in production, this would verify token and get user from database)
    const user = {
      id: 'user_1234567890_abc123',
      universityId: '20221245',
      email: '20221245@university.edu',
      role: 'student',
      firstName: 'Test',
      lastName: 'User',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    res.status(200).json({
      success: true,
      message: 'User profile retrieved successfully',
      data: { user }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get user profile',
      error: config.server.nodeEnv === 'development' ? error.message : undefined
    });
  }
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Smart Campus Assistant API - Simple Auth Server',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      health: '/api/auth/health'
    },
    features: {
      authentication: 'Mock authentication system for testing',
      cors: 'Configured CORS support',
      security: 'Security headers'
    }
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
app.use((error, req, res, next) => {
  console.error('Global error handler:', error);
  
  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Internal server error',
    ...(config.server.nodeEnv === 'development' && { stack: error.stack })
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Smart Campus Assistant API server listening on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${config.server.nodeEnv}`);
  console.log(`🔐 JWT Secret configured: ${config.jwt.secret ? 'Yes' : 'No'}`);
  console.log(`🌐 CORS Origins: ${config.cors.allowedOrigins.join(', ')}`);
  console.log(`📝 Available endpoints:`);
  console.log(`   - Authentication: http://localhost:${PORT}/api/auth`);
  console.log(`   - Health Check: http://localhost:${PORT}/api/auth/health`);
  console.log(`\n🧪 Test the authentication system:`);
  console.log(`   curl http://localhost:${PORT}/api/auth/health`);
  console.log(`   curl -X POST http://localhost:${PORT}/api/auth/register -H "Content-Type: application/json" -d '{"universityId":"20221245","email":"test@test.com","password":"123456","role":"student","firstName":"Test","lastName":"User"}'`);
  console.log(`   curl -X POST http://localhost:${PORT}/api/auth/login -H "Content-Type: application/json" -d '{"universityId":"20221245","password":"123456"}'`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  process.exit(0);
});

export default app;
