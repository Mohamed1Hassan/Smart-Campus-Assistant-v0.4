#!/bin/bash

# Smart Campus Assistant - Production Build Script
# This script builds the application for production deployment

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
LOG_FILE="$PROJECT_ROOT/logs/build.log"

# Functions
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1" | tee -a "$LOG_FILE"
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1" | tee -a "$LOG_FILE"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1" | tee -a "$LOG_FILE"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1" | tee -a "$LOG_FILE"
    exit 1
}

# Check prerequisites
check_prerequisites() {
    log "Checking build prerequisites..."
    
    # Check if Node.js is installed
    if ! command -v node &> /dev/null; then
        error "Node.js is not installed. Please install Node.js first."
    fi
    
    # Check if npm is installed
    if ! command -v npm &> /dev/null; then
        error "npm is not installed. Please install npm first."
    fi
    
    # Check if Docker is installed
    if ! command -v docker &> /dev/null; then
        error "Docker is not installed. Please install Docker first."
    fi
    
    # Check if Docker Compose is installed
    if ! command -v docker-compose &> /dev/null; then
        error "Docker Compose is not installed. Please install Docker Compose first."
    fi
    
    success "Prerequisites check passed"
}

# Install dependencies
install_dependencies() {
    log "Installing dependencies..."
    
    cd "$PROJECT_ROOT"
    
    # Install Node.js dependencies
    npm ci --only=production
    
    # Generate Prisma client
    npx prisma generate
    
    success "Dependencies installed successfully"
}

# Build frontend
build_frontend() {
    log "Building frontend application..."
    
    cd "$PROJECT_ROOT"
    
    # Set production environment
    export NODE_ENV=production
    
    # Build the React application
    npm run build
    
    # Check if build was successful
    if [[ -d "dist" ]]; then
        success "Frontend build completed successfully"
    else
        error "Frontend build failed - dist directory not found"
    fi
}

# Build Docker images
build_docker_images() {
    log "Building Docker images..."
    
    cd "$PROJECT_ROOT"
    
    # Build backend image
    log "Building backend Docker image..."
    docker build -f Dockerfile.backend -t smart-campus-backend:latest .
    
    # Build frontend image
    log "Building frontend Docker image..."
    docker build -f Dockerfile.frontend -t smart-campus-frontend:latest .
    
    success "Docker images built successfully"
}

# Run tests
run_tests() {
    log "Running tests..."
    
    cd "$PROJECT_ROOT"
    
    # Run unit tests
    log "Running unit tests..."
    npm run test:ci
    
    # Run linting
    log "Running linting..."
    npm run lint
    
    # Run type checking
    log "Running type checking..."
    npm run typecheck
    
    success "All tests passed"
}

# Optimize build
optimize_build() {
    log "Optimizing build..."
    
    cd "$PROJECT_ROOT"
    
    # Analyze bundle size
    if command -v npx &> /dev/null; then
        log "Analyzing bundle size..."
        npx vite-bundle-analyzer dist/stats.html || warning "Bundle analyzer not available"
    fi
    
    # Compress static assets
    log "Compressing static assets..."
    find dist -name "*.js" -o -name "*.css" | xargs gzip -k 2>/dev/null || warning "gzip not available"
    
    success "Build optimization completed"
}

# Create build manifest
create_manifest() {
    log "Creating build manifest..."
    
    cd "$PROJECT_ROOT"
    
    local manifest_file="dist/build-manifest.json"
    
    cat > "$manifest_file" << EOF
{
  "buildTime": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "version": "$(node -p "require('./package.json').version")",
  "gitCommit": "$(git rev-parse HEAD 2>/dev/null || echo 'unknown')",
  "gitBranch": "$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo 'unknown')",
  "nodeVersion": "$(node --version)",
  "npmVersion": "$(npm --version)",
  "buildEnvironment": "production",
  "dockerImages": {
    "backend": "smart-campus-backend:latest",
    "frontend": "smart-campus-frontend:latest"
  }
}
EOF
    
    success "Build manifest created at $manifest_file"
}

# Main build function
main() {
    log "Starting Smart Campus Assistant build process..."
    
    # Create logs directory
    mkdir -p "$PROJECT_ROOT/logs"
    
    # Parse command line arguments
    local skip_tests=false
    local skip_optimization=false
    
    while [[ $# -gt 0 ]]; do
        case $1 in
            --skip-tests)
                skip_tests=true
                shift
                ;;
            --skip-optimization)
                skip_optimization=true
                shift
                ;;
            --help)
                echo "Usage: $0 [OPTIONS]"
                echo "Options:"
                echo "  --skip-tests         Skip running tests"
                echo "  --skip-optimization  Skip build optimization"
                echo "  --help              Show this help message"
                exit 0
                ;;
            *)
                error "Unknown option: $1"
                ;;
        esac
    done
    
    # Execute build steps
    check_prerequisites
    install_dependencies
    
    if [[ "$skip_tests" != "true" ]]; then
        run_tests
    fi
    
    build_frontend
    build_docker_images
    
    if [[ "$skip_optimization" != "true" ]]; then
        optimize_build
    fi
    
    create_manifest
    
    success "Smart Campus Assistant build completed successfully!"
    log "Build artifacts are ready in the dist/ directory"
    log "Docker images are ready for deployment"
}

# Run main function
main "$@"
