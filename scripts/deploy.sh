#!/bin/bash

# Smart Campus Assistant - Production Deployment Script
# This script handles the complete deployment process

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
ENV_FILE="$PROJECT_ROOT/.env"
BACKUP_DIR="$PROJECT_ROOT/backups"
LOG_FILE="$PROJECT_ROOT/logs/deploy.log"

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

# Check if running as root
check_root() {
    if [[ $EUID -eq 0 ]]; then
        error "This script should not be run as root for security reasons"
    fi
}

# Check prerequisites
check_prerequisites() {
    log "Checking prerequisites..."
    
    # Check if Docker is installed
    if ! command -v docker &> /dev/null; then
        error "Docker is not installed. Please install Docker first."
    fi
    
    # Check if Docker Compose is installed
    if ! command -v docker-compose &> /dev/null; then
        error "Docker Compose is not installed. Please install Docker Compose first."
    fi
    
    # Check if .env file exists
    if [[ ! -f "$ENV_FILE" ]]; then
        error "Environment file .env not found. Please copy env.production.example to .env and configure it."
    fi
    
    # Check if required directories exist
    mkdir -p "$PROJECT_ROOT/logs"
    mkdir -p "$PROJECT_ROOT/backups"
    mkdir -p "$PROJECT_ROOT/ssl"
    mkdir -p "$PROJECT_ROOT/uploads"
    
    success "Prerequisites check passed"
}

# Backup current deployment
backup_current() {
    log "Creating backup of current deployment..."
    
    local backup_name="backup_$(date +%Y%m%d_%H%M%S)"
    local backup_path="$BACKUP_DIR/$backup_name"
    
    mkdir -p "$backup_path"
    
    # Backup database
    if docker-compose ps db | grep -q "Up"; then
        log "Backing up database..."
        docker-compose exec -T db pg_dump -U postgres student_management > "$backup_path/database.sql"
    fi
    
    # Backup uploads
    if [[ -d "$PROJECT_ROOT/uploads" ]]; then
        log "Backing up uploads..."
        cp -r "$PROJECT_ROOT/uploads" "$backup_path/"
    fi
    
    # Backup configuration
    if [[ -f "$ENV_FILE" ]]; then
        cp "$ENV_FILE" "$backup_path/"
    fi
    
    # Create backup manifest
    cat > "$backup_path/manifest.txt" << EOF
Backup created: $(date)
Git commit: $(git rev-parse HEAD 2>/dev/null || echo "unknown")
Docker images: $(docker images --format "table {{.Repository}}:{{.Tag}}" | grep smart-campus || echo "none")
EOF
    
    success "Backup created at $backup_path"
}

# Pull latest code
pull_latest() {
    log "Pulling latest code from repository..."
    
    if [[ -d "$PROJECT_ROOT/.git" ]]; then
        git fetch origin
        git reset --hard origin/main
        success "Code updated to latest version"
    else
        warning "Not a git repository, skipping code update"
    fi
}

# Build and deploy
deploy() {
    log "Building and deploying application..."
    
    cd "$PROJECT_ROOT"
    
    # Stop existing containers
    log "Stopping existing containers..."
    docker-compose down --remove-orphans
    
    # Pull latest images
    log "Pulling latest base images..."
    docker-compose pull
    
    # Build application images
    log "Building application images..."
    docker-compose build --no-cache
    
    # Start services
    log "Starting services..."
    docker-compose up -d
    
    # Wait for services to be healthy
    log "Waiting for services to be healthy..."
    sleep 30
    
    # Check service health
    check_health
    
    success "Deployment completed successfully"
}

# Check service health
check_health() {
    log "Checking service health..."
    
    local max_attempts=30
    local attempt=1
    
    while [[ $attempt -le $max_attempts ]]; do
        log "Health check attempt $attempt/$max_attempts"
        
        # Check backend health
        if curl -f http://localhost:3000/health &>/dev/null; then
            success "Backend is healthy"
        else
            warning "Backend health check failed"
        fi
        
        # Check frontend health
        if curl -f http://localhost/ &>/dev/null; then
            success "Frontend is healthy"
        else
            warning "Frontend health check failed"
        fi
        
        # Check database health
        if docker-compose exec -T db pg_isready -U postgres &>/dev/null; then
            success "Database is healthy"
        else
            warning "Database health check failed"
        fi
        
        # Check Redis health
        if docker-compose exec -T redis redis-cli ping | grep -q "PONG"; then
            success "Redis is healthy"
        else
            warning "Redis health check failed"
        fi
        
        attempt=$((attempt + 1))
        sleep 10
    done
}

# Run database migrations
run_migrations() {
    log "Running database migrations..."
    
    # Wait for database to be ready
    local max_attempts=30
    local attempt=1
    
    while [[ $attempt -le $max_attempts ]]; do
        if docker-compose exec -T db pg_isready -U postgres &>/dev/null; then
            break
        fi
        log "Waiting for database... ($attempt/$max_attempts)"
        sleep 2
        attempt=$((attempt + 1))
    done
    
    if [[ $attempt -gt $max_attempts ]]; then
        error "Database is not ready after $max_attempts attempts"
    fi
    
    # Run Prisma migrations
    docker-compose exec backend npx prisma migrate deploy
    
    success "Database migrations completed"
}

# Cleanup old resources
cleanup() {
    log "Cleaning up old resources..."
    
    # Remove unused Docker images
    docker image prune -f
    
    # Remove unused Docker volumes
    docker volume prune -f
    
    # Remove old backups (keep last 7 days)
    find "$BACKUP_DIR" -type d -name "backup_*" -mtime +7 -exec rm -rf {} \; 2>/dev/null || true
    
    success "Cleanup completed"
}

# Main deployment function
main() {
    log "Starting Smart Campus Assistant deployment..."
    
    check_root
    check_prerequisites
    
    # Parse command line arguments
    while [[ $# -gt 0 ]]; do
        case $1 in
            --no-backup)
                NO_BACKUP=true
                shift
                ;;
            --no-migrate)
                NO_MIGRATE=true
                shift
                ;;
            --no-cleanup)
                NO_CLEANUP=true
                shift
                ;;
            --help)
                echo "Usage: $0 [OPTIONS]"
                echo "Options:"
                echo "  --no-backup    Skip backup creation"
                echo "  --no-migrate   Skip database migrations"
                echo "  --no-cleanup   Skip cleanup of old resources"
                echo "  --help         Show this help message"
                exit 0
                ;;
            *)
                error "Unknown option: $1"
                ;;
        esac
    done
    
    # Execute deployment steps
    if [[ "$NO_BACKUP" != "true" ]]; then
        backup_current
    fi
    
    pull_latest
    deploy
    
    if [[ "$NO_MIGRATE" != "true" ]]; then
        run_migrations
    fi
    
    if [[ "$NO_CLEANUP" != "true" ]]; then
        cleanup
    fi
    
    success "Smart Campus Assistant deployment completed successfully!"
    log "Application is available at: http://localhost"
    log "Monitoring dashboard: http://localhost:3001"
    log "Prometheus metrics: http://localhost:9090"
}

# Run main function
main "$@"