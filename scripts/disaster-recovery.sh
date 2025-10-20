#!/bin/bash

# Smart Campus Assistant - Disaster Recovery Script
# This script handles disaster recovery procedures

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
BACKUP_DIR="$PROJECT_ROOT/backups"
LOG_FILE="$PROJECT_ROOT/logs/disaster-recovery.log"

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
}

# Create logs directory
mkdir -p "$PROJECT_ROOT/logs"

# 1. Full System Recovery
full_system_recovery() {
    local backup_file="$1"
    
    if [[ -z "$backup_file" ]]; then
        error "Backup file not specified"
        return 1
    fi
    
    if [[ ! -f "$backup_file" ]]; then
        error "Backup file not found: $backup_file"
        return 1
    fi
    
    log "🚨 Starting full system recovery from: $backup_file"
    
    # Stop all services
    log "Stopping all services..."
    docker-compose down --remove-orphans || true
    
    # Extract backup
    log "Extracting backup..."
    local temp_dir=$(mktemp -d)
    tar -xzf "$backup_file" -C "$temp_dir"
    
    # Restore database
    log "Restoring database..."
    docker-compose up -d db
    sleep 30
    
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
        return 1
    fi
    
    # Restore database from backup
    local db_backup=$(find "$temp_dir" -name "database.sql" | head -1)
    if [[ -f "$db_backup" ]]; then
        docker-compose exec -T db psql -U postgres -d student_management < "$db_backup"
        success "Database restored successfully"
    else
        error "Database backup not found in archive"
        return 1
    fi
    
    # Restore uploads
    log "Restoring uploads..."
    local uploads_backup=$(find "$temp_dir" -name "uploads" -type d | head -1)
    if [[ -d "$uploads_backup" ]]; then
        rm -rf "$PROJECT_ROOT/uploads"
        cp -r "$uploads_backup" "$PROJECT_ROOT/"
        success "Uploads restored successfully"
    else
        warning "Uploads backup not found in archive"
    fi
    
    # Restore configuration
    log "Restoring configuration..."
    local config_backup=$(find "$temp_dir" -name ".env" | head -1)
    if [[ -f "$config_backup" ]]; then
        cp "$config_backup" "$PROJECT_ROOT/.env"
        success "Configuration restored successfully"
    else
        warning "Configuration backup not found in archive"
    fi
    
    # Clean up temporary directory
    rm -rf "$temp_dir"
    
    # Start all services
    log "Starting all services..."
    docker-compose up -d
    
    # Wait for services to be healthy
    log "Waiting for services to be healthy..."
    sleep 60
    
    # Verify recovery
    if curl -f http://localhost/health &>/dev/null; then
        success "Full system recovery completed successfully"
    else
        error "System recovery verification failed"
        return 1
    fi
}

# 2. Database Recovery
database_recovery() {
    local backup_file="$1"
    
    if [[ -z "$backup_file" ]]; then
        error "Database backup file not specified"
        return 1
    fi
    
    if [[ ! -f "$backup_file" ]]; then
        error "Database backup file not found: $backup_file"
        return 1
    fi
    
    log "🗄️ Starting database recovery from: $backup_file"
    
    # Stop application services
    log "Stopping application services..."
    docker-compose stop backend frontend || true
    
    # Ensure database is running
    docker-compose up -d db
    sleep 30
    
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
        return 1
    fi
    
    # Drop existing database
    log "Dropping existing database..."
    docker-compose exec -T db psql -U postgres -c "DROP DATABASE IF EXISTS student_management;"
    
    # Create new database
    log "Creating new database..."
    docker-compose exec -T db psql -U postgres -c "CREATE DATABASE student_management;"
    
    # Restore database
    log "Restoring database..."
    if [[ "$backup_file" == *.sql ]]; then
        docker-compose exec -T db psql -U postgres -d student_management < "$backup_file"
    elif [[ "$backup_file" == *.dump ]]; then
        docker-compose exec -T db pg_restore -U postgres -d student_management "$backup_file"
    else
        error "Unsupported backup file format: $backup_file"
        return 1
    fi
    
    success "Database restored successfully"
    
    # Start application services
    log "Starting application services..."
    docker-compose up -d
    
    # Wait for services to be healthy
    log "Waiting for services to be healthy..."
    sleep 30
    
    # Verify recovery
    if curl -f http://localhost/health &>/dev/null; then
        success "Database recovery completed successfully"
    else
        error "Database recovery verification failed"
        return 1
    fi
}

# 3. Configuration Recovery
configuration_recovery() {
    local backup_file="$1"
    
    if [[ -z "$backup_file" ]]; then
        error "Configuration backup file not specified"
        return 1
    fi
    
    if [[ ! -f "$backup_file" ]]; then
        error "Configuration backup file not found: $backup_file"
        return 1
    fi
    
    log "⚙️ Starting configuration recovery from: $backup_file"
    
    # Stop all services
    log "Stopping all services..."
    docker-compose down --remove-orphans || true
    
    # Extract configuration backup
    log "Extracting configuration backup..."
    local temp_dir=$(mktemp -d)
    tar -xzf "$backup_file" -C "$temp_dir"
    
    # Restore .env file
    local env_backup=$(find "$temp_dir" -name ".env" | head -1)
    if [[ -f "$env_backup" ]]; then
        cp "$env_backup" "$PROJECT_ROOT/.env"
        success "Environment configuration restored"
    else
        warning "Environment configuration not found in backup"
    fi
    
    # Restore docker-compose.yml
    local compose_backup=$(find "$temp_dir" -name "docker-compose.yml" | head -1)
    if [[ -f "$compose_backup" ]]; then
        cp "$compose_backup" "$PROJECT_ROOT/docker-compose.yml"
        success "Docker Compose configuration restored"
    else
        warning "Docker Compose configuration not found in backup"
    fi
    
    # Restore SSL certificates
    local ssl_backup=$(find "$temp_dir" -name "ssl" -type d | head -1)
    if [[ -d "$ssl_backup" ]]; then
        rm -rf "$PROJECT_ROOT/ssl"
        cp -r "$ssl_backup" "$PROJECT_ROOT/"
        success "SSL certificates restored"
    else
        warning "SSL certificates not found in backup"
    fi
    
    # Restore monitoring configuration
    local monitoring_backup=$(find "$temp_dir" -name "monitoring" -type d | head -1)
    if [[ -d "$monitoring_backup" ]]; then
        rm -rf "$PROJECT_ROOT/monitoring"
        cp -r "$monitoring_backup" "$PROJECT_ROOT/"
        success "Monitoring configuration restored"
    else
        warning "Monitoring configuration not found in backup"
    fi
    
    # Clean up temporary directory
    rm -rf "$temp_dir"
    
    # Start all services
    log "Starting all services..."
    docker-compose up -d
    
    # Wait for services to be healthy
    log "Waiting for services to be healthy..."
    sleep 60
    
    # Verify recovery
    if curl -f http://localhost/health &>/dev/null; then
        success "Configuration recovery completed successfully"
    else
        error "Configuration recovery verification failed"
        return 1
    fi
}

# 4. Test Recovery Procedures
test_recovery() {
    log "🧪 Testing disaster recovery procedures..."
    
    # Create test backup
    log "Creating test backup..."
    local test_backup="$BACKUP_DIR/test_recovery_$(date +%Y%m%d_%H%M%S).tar.gz"
    ./scripts/backup.sh --type full --skip-s3 --skip-cleanup
    
    # Find the latest backup
    local latest_backup=$(find "$BACKUP_DIR" -name "*_backup_*.tar.gz" | sort | tail -1)
    
    if [[ -z "$latest_backup" ]]; then
        error "No backup found for testing"
        return 1
    fi
    
    log "Testing recovery with backup: $latest_backup"
    
    # Test full system recovery
    log "Testing full system recovery..."
    if full_system_recovery "$latest_backup"; then
        success "Full system recovery test passed"
    else
        error "Full system recovery test failed"
        return 1
    fi
    
    success "Disaster recovery test completed successfully"
}

# 5. List Available Backups
list_backups() {
    log "📋 Listing available backups..."
    
    if [[ ! -d "$BACKUP_DIR" ]]; then
        warning "Backup directory not found: $BACKUP_DIR"
        return 1
    fi
    
    echo "Available backups:"
    echo "=================="
    
    # List full backups
    echo "Full Backups:"
    find "$BACKUP_DIR" -name "*_backup_*.tar.gz" -type f | sort -r | head -10 | while read -r backup; do
        local size=$(du -h "$backup" | cut -f1)
        local date=$(stat -c "%y" "$backup" | cut -d' ' -f1)
        local time=$(stat -c "%y" "$backup" | cut -d' ' -f2 | cut -d'.' -f1)
        echo "  $backup ($size, $date $time)"
    done
    
    echo ""
    
    # List database backups
    echo "Database Backups:"
    find "$BACKUP_DIR" -name "db_backup_*.sql" -o -name "db_backup_*.dump" | sort -r | head -10 | while read -r backup; do
        local size=$(du -h "$backup" | cut -f1)
        local date=$(stat -c "%y" "$backup" | cut -d' ' -f1)
        local time=$(stat -c "%y" "$backup" | cut -d' ' -f2 | cut -d'.' -f1)
        echo "  $backup ($size, $date $time)"
    done
    
    echo ""
    
    # List configuration backups
    echo "Configuration Backups:"
    find "$BACKUP_DIR" -name "config_backup_*.tar.gz" | sort -r | head -10 | while read -r backup; do
        local size=$(du -h "$backup" | cut -f1)
        local date=$(stat -c "%y" "$backup" | cut -d' ' -f1)
        local time=$(stat -c "%y" "$backup" | cut -d' ' -f2 | cut -d'.' -f1)
        echo "  $backup ($size, $date $time)"
    done
}

# 6. Emergency Procedures
emergency_procedures() {
    log "🚨 Executing emergency procedures..."
    
    # Check system status
    log "Checking system status..."
    
    # Check if services are running
    if ! docker-compose ps | grep -q "Up"; then
        warning "Some services are not running"
        
        # Try to restart services
        log "Attempting to restart services..."
        docker-compose up -d
        
        # Wait and check again
        sleep 30
        if docker-compose ps | grep -q "Up"; then
            success "Services restarted successfully"
        else
            error "Failed to restart services"
            return 1
        fi
    else
        success "All services are running"
    fi
    
    # Check database connectivity
    log "Checking database connectivity..."
    if docker-compose exec -T db pg_isready -U postgres &>/dev/null; then
        success "Database is accessible"
    else
        error "Database is not accessible"
        
        # Try to restart database
        log "Attempting to restart database..."
        docker-compose restart db
        sleep 30
        
        if docker-compose exec -T db pg_isready -U postgres &>/dev/null; then
            success "Database restarted successfully"
        else
            error "Database restart failed"
            return 1
        fi
    fi
    
    # Check application health
    log "Checking application health..."
    if curl -f http://localhost/health &>/dev/null; then
        success "Application is healthy"
    else
        error "Application health check failed"
        
        # Try to restart application
        log "Attempting to restart application..."
        docker-compose restart backend frontend
        sleep 30
        
        if curl -f http://localhost/health &>/dev/null; then
            success "Application restarted successfully"
        else
            error "Application restart failed"
            return 1
        fi
    fi
    
    success "Emergency procedures completed successfully"
}

# Main function
main() {
    log "🚨 Smart Campus Assistant Disaster Recovery"
    
    # Parse command line arguments
    case "${1:-}" in
        "full")
            full_system_recovery "$2"
            ;;
        "database")
            database_recovery "$2"
            ;;
        "config")
            configuration_recovery "$2"
            ;;
        "test")
            test_recovery
            ;;
        "list")
            list_backups
            ;;
        "emergency")
            emergency_procedures
            ;;
        "help"|"--help"|"-h")
            echo "Usage: $0 COMMAND [BACKUP_FILE]"
            echo ""
            echo "Commands:"
            echo "  full BACKUP_FILE     Perform full system recovery"
            echo "  database BACKUP_FILE Perform database recovery"
            echo "  config BACKUP_FILE   Perform configuration recovery"
            echo "  test                 Test recovery procedures"
            echo "  list                 List available backups"
            echo "  emergency            Execute emergency procedures"
            echo "  help                 Show this help message"
            echo ""
            echo "Examples:"
            echo "  $0 full /path/to/backup.tar.gz"
            echo "  $0 database /path/to/database.sql"
            echo "  $0 test"
            echo "  $0 list"
            echo "  $0 emergency"
            exit 0
            ;;
        "")
            error "No command specified"
            echo "Use '$0 help' for usage information"
            exit 1
            ;;
        *)
            error "Unknown command: $1"
            echo "Use '$0 help' for usage information"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
