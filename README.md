# Student Management System

A comprehensive, modern web application for managing students, courses, attendance, and academic activities with AI-powered chatbot assistance.

## 🚀 Features

### Core Functionality
- **User Management**: Complete user registration, authentication, and profile management
- **Course Management**: Create, update, and manage academic courses
- **Attendance Tracking**: Real-time attendance marking and monitoring
- **AI Chatbot**: Intelligent assistant for student queries and support
- **Notifications**: Real-time notifications and alerts
- **Analytics Dashboard**: Comprehensive reporting and analytics

### Technical Features
- **Modern Stack**: React 18, TypeScript, Node.js, Express, Prisma
- **Real-time Updates**: WebSocket integration for live data
- **Responsive Design**: Mobile-first, accessible UI
- **Security**: JWT authentication, rate limiting, input validation
- **Performance**: Code splitting, lazy loading, caching
- **Testing**: Comprehensive test coverage (Unit, Integration, E2E)
- **Monitoring**: Logging, error tracking, performance monitoring
- **Production Ready**: Docker, CI/CD, health checks

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern React with hooks and concurrent features
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Smooth animations and transitions
- **React Router** - Client-side routing
- **React Query** - Server state management
- **Zustand** - Lightweight state management

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **TypeScript** - Type-safe development
- **Prisma** - Modern database ORM
- **PostgreSQL** - Primary database
- **Redis** - Caching and session storage
- **JWT** - Authentication tokens
- **WebSocket** - Real-time communication

### DevOps & Tools
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Nginx** - Reverse proxy and load balancer
- **Jest** - Testing framework
- **Cypress** - E2E testing
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **GitHub Actions** - CI/CD pipeline

## 📋 Prerequisites

Before running this application, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** (v8 or higher)
- **Docker** (v20 or higher)
- **Docker Compose** (v2 or higher)
- **PostgreSQL** (v14 or higher)
- **Redis** (v6 or higher)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/student-management-system.git
cd student-management-system
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/student_management"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT
JWT_SECRET="your-super-secret-jwt-key"
SESSION_SECRET="your-super-secret-session-key"

# OpenAI (for chatbot)
OPENAI_API_KEY="your-openai-api-key"

# Email (optional)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"

# File Upload
UPLOAD_PATH="./uploads"
MAX_FILE_SIZE="10485760"

# Security
CORS_ORIGINS="http://localhost:3000,http://localhost:5173"
RATE_LIMIT_WINDOW="900000"
RATE_LIMIT_MAX="100"

# Monitoring
ENABLE_METRICS="true"
ENABLE_LOGGING="true"
LOG_LEVEL="info"
```

### 4. Database Setup

```bash
# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate

# Seed the database (optional)
npm run db:seed
```

### 5. Start Development Servers

```bash
# Start all services with Docker Compose
docker-compose up -d

# Or start individually
npm run dev          # Frontend (Vite)
npm run server:dev   # Backend (Node.js)
```

### 6. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **API Documentation**: http://localhost:3000/api-docs
- **Database Studio**: http://localhost:5555 (Prisma Studio)

## 🧪 Testing

### Run All Tests

```bash
npm test
```

### Run Specific Test Suites

```bash
# Unit tests
npm run test:unit

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e

# Test coverage
npm run test:coverage
```

### Test Commands

```bash
# Watch mode
npm run test:watch

# CI mode
npm run test:ci

# Cypress GUI
npm run cypress:open

# Cypress headless
npm run cypress:run
```

## 🏗️ Building for Production

### 1. Build the Application

```bash
npm run build
```

### 2. Docker Build

```bash
# Build Docker image
docker build -t student-management-system .

# Run with Docker Compose
docker-compose -f docker-compose.prod.yml up -d
```

### 3. Deploy

```bash
# Using deployment script
./scripts/deploy.sh

# Manual deployment
npm run deploy
```

## 📁 Project Structure

```
student-management-system/
├── src/                          # Frontend source code
│   ├── components/               # React components
│   │   ├── common/              # Reusable components
│   │   ├── forms/               # Form components
│   │   ├── layout/              # Layout components
│   │   └── admin/               # Admin-specific components
│   ├── pages/                   # Page components
│   ├── hooks/                   # Custom React hooks
│   ├── services/                # API services
│   ├── utils/                   # Utility functions
│   ├── contexts/                # React contexts
│   ├── types/                   # TypeScript type definitions
│   └── styles/                  # Global styles
├── server/                      # Backend source code
│   ├── controllers/             # Route controllers
│   ├── middleware/              # Express middleware
│   ├── models/                  # Database models
│   ├── routes/                  # API routes
│   ├── services/                # Business logic
│   └── utils/                   # Utility functions
├── prisma/                      # Database schema and migrations
├── tests/                       # Test files
│   ├── unit/                    # Unit tests
│   ├── integration/             # Integration tests
│   └── e2e/                     # End-to-end tests
├── cypress/                     # Cypress E2E tests
├── docs/                        # Documentation
├── scripts/                     # Build and deployment scripts
├── docker/                      # Docker configuration
└── public/                      # Static assets
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `DATABASE_URL` | PostgreSQL connection string | - | ✅ |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` | ❌ |
| `JWT_SECRET` | JWT signing secret | - | ✅ |
| `SESSION_SECRET` | Session secret | - | ✅ |
| `OPENAI_API_KEY` | OpenAI API key for chatbot | - | ❌ |
| `CORS_ORIGINS` | Allowed CORS origins | `http://localhost:3000` | ❌ |
| `RATE_LIMIT_MAX` | Rate limit per window | `100` | ❌ |
| `LOG_LEVEL` | Logging level | `info` | ❌ |

### Database Configuration

The application uses Prisma as the ORM. Database configuration is managed through:

- `prisma/schema.prisma` - Database schema
- `prisma/migrations/` - Database migrations
- Environment variables for connection strings

### Security Configuration

Security features include:

- **JWT Authentication** - Secure token-based authentication
- **Rate Limiting** - API rate limiting to prevent abuse
- **CORS** - Cross-origin resource sharing configuration
- **Input Validation** - Comprehensive input validation and sanitization
- **XSS Protection** - Cross-site scripting protection
- **CSRF Protection** - Cross-site request forgery protection

## 📊 Monitoring & Logging

### Logging

The application includes comprehensive logging:

- **Console Logging** - Development environment
- **File Logging** - Production environment
- **Database Logging** - Optional database logging
- **Structured Logging** - JSON-formatted logs

### Monitoring

Monitoring features include:

- **Health Checks** - Application health monitoring
- **Performance Metrics** - Response time and throughput
- **Error Tracking** - Error monitoring and alerting
- **User Analytics** - User behavior tracking

### Metrics

Available metrics:

- Request count and response times
- Database query performance
- Memory and CPU usage
- Error rates and types
- User activity metrics

## 🚀 Deployment

### Docker Deployment

1. **Build the image**:
   ```bash
   docker build -t student-management-system .
   ```

2. **Run with Docker Compose**:
   ```bash
   docker-compose up -d
   ```

### Production Deployment

1. **Prepare environment**:
   ```bash
   cp .env.example .env.production
   # Edit .env.production with production values
   ```

2. **Deploy**:
   ```bash
   ./scripts/deploy.sh production
   ```

### CI/CD Pipeline

The project includes GitHub Actions workflows for:

- **Automated Testing** - Run tests on every push
- **Code Quality** - Linting and type checking
- **Security Scanning** - Dependency vulnerability scanning
- **Deployment** - Automated deployment to staging/production

## 🤝 Contributing

### Development Workflow

1. **Fork the repository**
2. **Create a feature branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make your changes**
4. **Run tests**:
   ```bash
   npm test
   ```
5. **Commit your changes**:
   ```bash
   git commit -m "Add your feature"
   ```
6. **Push to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```
7. **Create a Pull Request**

### Code Standards

- **TypeScript** - All new code must be in TypeScript
- **ESLint** - Follow the configured ESLint rules
- **Prettier** - Code formatting with Prettier
- **Testing** - Write tests for new features
- **Documentation** - Update documentation for new features

### Commit Convention

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
type(scope): description

feat(auth): add JWT authentication
fix(api): resolve user creation bug
docs(readme): update installation instructions
```

## 📚 API Documentation

### Interactive Documentation

Access the interactive API documentation at:
- **Development**: http://localhost:3000/api-docs
- **Production**: https://api.studentmanagement.com/api-docs

### API Endpoints

#### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/logout` - User logout

#### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

#### Courses
- `GET /api/courses` - Get all courses
- `POST /api/courses` - Create course
- `PUT /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete course

#### Attendance
- `GET /api/attendance` - Get attendance records
- `POST /api/attendance` - Mark attendance
- `PUT /api/attendance/:id` - Update attendance

#### Chatbot
- `POST /api/chatbot/message` - Send message to chatbot

## 🐛 Troubleshooting

### Common Issues

#### Database Connection Issues
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Check connection
psql -h localhost -U username -d student_management
```

#### Redis Connection Issues
```bash
# Check if Redis is running
redis-cli ping

# Check Redis logs
sudo journalctl -u redis
```

#### Port Already in Use
```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>
```

### Debug Mode

Enable debug mode by setting:
```env
DEBUG=*
LOG_LEVEL=debug
```

### Logs

Check application logs:
```bash
# Docker logs
docker-compose logs -f app

# File logs
tail -f logs/app.log
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **React Team** - For the amazing React framework
- **Prisma Team** - For the excellent database ORM
- **Tailwind CSS** - For the utility-first CSS framework
- **OpenAI** - For the AI chatbot capabilities
- **Contributors** - Thank you to all contributors

## 📞 Support

For support and questions:

- **Email**: support@studentmanagement.com
- **Documentation**: https://docs.studentmanagement.com
- **Issues**: https://github.com/your-username/student-management-system/issues
- **Discussions**: https://github.com/your-username/student-management-system/discussions

---

Made with ❤️ by the Student Management System Team