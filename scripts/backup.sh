#!/bin/bash

# Smart Campus Assistant - Database Backup Script
# This script handles automated database backups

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
LOG_FILE="$PROJECT_ROOT/logs/backup.log"
RETENTION_DAYS=30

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

# Check database connection
check_database_connection() {
    log "Checking database connection..."
    
    if docker-compose exec -T db pg_isready -U postgres &>/dev/null; then
        success "Database connection established"
    else
        error "Database is not accessible"
    fi
}

# Create database backup
create_database_backup() {
    log "Creating database backup..."
    
    local timestamp=$(date +%Y%m%d_%H%M%S)
    local backup_name="db_backup_$timestamp"
    local backup_path="$BACKUP_DIR/$backup_name"
    
    mkdir -p "$backup_path"
    
    # Create database dump
    log "Creating PostgreSQL dump..."
    docker-compose exec -T db pg_dump -U postgres -d student_management --verbose --format=custom --compress=9 > "$backup_path/database.dump"
    
    # Create SQL dump as well
    log "Creating SQL dump..."
    docker-compose exec -T db pg_dump -U postgres -d student_management --verbose > "$backup_path/database.sql"
    
    # Create schema-only dump
    log "Creating schema dump..."
    docker-compose exec -T db pg_dump -U postgres -d student_management --schema-only --verbose > "$backup_path/schema.sql"
    
    # Create data-only dump
    log "Creating data dump..."
    docker-compose exec -T db pg_dump -U postgres -d student_management --data-only --verbose > "$backup_path/data.sql"
    
    success "Database backup created at $backup_path"
}

# Backup uploads directory
backup_uploads() {
    log "Backing up uploads directory..."
    
    local timestamp=$(date +%Y%m%d_%H%M%S)
    local backup_name="uploads_backup_$timestamp"
    local backup_path="$BACKUP_DIR/$backup_name"
    
    if [[ -d "$PROJECT_ROOT/uploads" ]]; then
        mkdir -p "$backup_path"
        cp -r "$PROJECT_ROOT/uploads" "$backup_path/"
        success "Uploads backup created at $backup_path"
    else
        warning "Uploads directory not found, skipping uploads backup"
    fi
}

# Backup configuration files
backup_configuration() {
    log "Backing up configuration files..."
    
    local timestamp=$(date +%Y%m%d_%H%M%S)
    local backup_name="config_backup_$timestamp"
    local backup_path="$BACKUP_DIR/$backup_name"
    
    mkdir -p "$backup_path"
    
    # Backup environment file
    if [[ -f "$PROJECT_ROOT/.env" ]]; then
        cp "$PROJECT_ROOT/.env" "$backup_path/"
    fi
    
    # Backup Docker Compose file
    if [[ -f "$PROJECT_ROOT/docker-compose.yml" ]]; then
        cp "$PROJECT_ROOT/docker-compose.yml" "$backup_path/"
    fi
    
    # Backup SSL certificates
    if [[ -d "$PROJECT_ROOT/ssl" ]]; then
        cp -r "$PROJECT_ROOT/ssl" "$backup_path/"
    fi
    
    # Backup monitoring configuration
    if [[ -d "$PROJECT_ROOT/monitoring" ]]; then
        cp -r "$PROJECT_ROOT/monitoring" "$backup_path/"
    fi
    
    success "Configuration backup created at $backup_path"
}

# Create backup manifest
create_backup_manifest() {
    local backup_path="$1"
    local manifest_file="$backup_path/manifest.txt"
    
    log "Creating backup manifest..."
    
    cat > "$manifest_file" << EOF
Smart Campus Assistant Backup Manifest
=====================================

Backup created: $(date)
Backup type: $2
Git commit: $(git rev-parse HEAD 2>/dev/null || echo "unknown")
Git branch: $(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "unknown")
Docker images:
$(docker images --format "table {{.Repository}}:{{.Tag}}\t{{.Size}}" | grep smart-campus || echo "none")

Database information:
$(docker-compose exec -T db psql -U postgres -d student_management -c "SELECT version();" 2>/dev/null || echo "unknown")

System information:
- Hostname: $(hostname)
- OS: $(uname -a)
- Disk usage: $(df -h / | tail -1)
- Memory usage: $(free -h | grep Mem)

Backup contents:
$(ls -la "$backup_path")
EOF
    
    success "Backup manifest created"
}

# Compress backup
compress_backup() {
    local backup_path="$1"
    local compressed_file="${backup_path}.tar.gz"
    
    log "Compressing backup..."
    
    tar -czf "$compressed_file" -C "$(dirname "$backup_path")" "$(basename "$backup_path")"
    
    if [[ -f "$compressed_file" ]]; then
        rm -rf "$backup_path"
        success "Backup compressed to $compressed_file"
    else
        error "Failed to compress backup"
    fi
}

# Upload to S3 (if configured)
upload_to_s3() {
    local backup_file="$1"
    
    if [[ -n "$AWS_ACCESS_KEY_ID" && -n "$AWS_SECRET_ACCESS_KEY" && -n "$BACKUP_S3_BUCKET" ]]; then
        log "Uploading backup to S3..."
        
        if command -v aws &> /dev/null; then
            aws s3 cp "$backup_file" "s3://$BACKUP_S3_BUCKET/backups/$(basename "$backup_file")"
            success "Backup uploaded to S3"
        else
            warning "AWS CLI not found, skipping S3 upload"
        fi
    else
        warning "S3 configuration not found, skipping S3 upload"
    fi
}

# Cleanup old backups
cleanup_old_backups() {
    log "Cleaning up old backups (older than $RETENTION_DAYS days)..."
    
    find "$BACKUP_DIR" -name "*.tar.gz" -mtime +$RETENTION_DAYS -delete 2>/dev/null || true
    find "$BACKUP_DIR" -type d -name "*_backup_*" -mtime +$RETENTION_DAYS -exec rm -rf {} \; 2>/dev/null || true
    
    success "Old backups cleaned up"
}

# Verify backup integrity
verify_backup() {
    local backup_file="$1"
    
    log "Verifying backup integrity..."
    
    # Test if the compressed file can be extracted
    if tar -tzf "$backup_file" > /dev/null 2>&1; then
        success "Backup integrity verified"
    else
        error "Backup integrity check failed"
    fi
}

# Send notification (if configured)
send_notification() {
    local message="$1"
    local status="$2"
    
    # Email notification
    if [[ -n "$EMAIL_FROM" && -n "$SMTP_HOST" ]]; then
        log "Sending email notification..."
        # Implementation would depend on your email service
        warning "Email notification not implemented"
    fi
    
    # Slack notification
    if [[ -n "$SLACK_WEBHOOK_URL" ]]; then
        log "Sending Slack notification..."
        curl -X POST -H 'Content-type: application/json' \
            --data "{\"text\":\"$message\"}" \
            "$SLACK_WEBHOOK_URL" 2>/dev/null || warning "Failed to send Slack notification"
    fi
}

# Main backup function
main() {
    log "Starting Smart Campus Assistant backup process..."
    
    # Create necessary directories
    mkdir -p "$BACKUP_DIR"
    mkdir -p "$PROJECT_ROOT/logs"
    
    # Parse command line arguments
    local backup_type="full"
    local skip_uploads=false
    local skip_config=false
    local skip_compression=false
    local skip_s3=false
    local skip_cleanup=false
    
    while [[ $# -gt 0 ]]; do
        case $1 in
            --type)
                backup_type="$2"
                shift 2
                ;;
            --skip-uploads)
                skip_uploads=true
                shift
                ;;
            --skip-config)
                skip_config=true
                shift
                ;;
            --skip-compression)
                skip_compression=false
                shift
                ;;
            --skip-s3)
                skip_s3=true
                shift
                ;;
            --skip-cleanup)
                skip_cleanup=true
                shift
                ;;
            --help)
                echo "Usage: $0 [OPTIONS]"
                echo "Options:"
                echo "  --type TYPE          Backup type: full, database, uploads, config (default: full)"
                echo "  --skip-uploads       Skip uploads backup"
                echo "  --skip-config        Skip configuration backup"
                echo "  --skip-compression   Skip backup compression"
                echo "  --skip-s3            Skip S3 upload"
                echo "  --skip-cleanup       Skip cleanup of old backups"
                echo "  --help              Show this help message"
                exit 0
                ;;
            *)
                error "Unknown option: $1"
                ;;
        esac
    done
    
    # Execute backup based on type
    case $backup_type in
        "full")
            check_database_connection
            create_database_backup
            if [[ "$skip_uploads" != "true" ]]; then
                backup_uploads
            fi
            if [[ "$skip_config" != "true" ]]; then
                backup_configuration
            fi
            ;;
        "database")
            check_database_connection
            create_database_backup
            ;;
        "uploads")
            backup_uploads
            ;;
        "config")
            backup_configuration
            ;;
        *)
            error "Invalid backup type: $backup_type"
            ;;
    esac
    
    # Create manifest for the latest backup
    local latest_backup=$(find "$BACKUP_DIR" -name "*_backup_*" -type d | sort | tail -1)
    if [[ -n "$latest_backup" ]]; then
        create_backup_manifest "$latest_backup" "$backup_type"
        
        # Compress backup
        if [[ "$skip_compression" != "true" ]]; then
            compress_backup "$latest_backup"
            local compressed_file="${latest_backup}.tar.gz"
            verify_backup "$compressed_file"
            
            # Upload to S3
            if [[ "$skip_s3" != "true" ]]; then
                upload_to_s3 "$compressed_file"
            fi
        fi
    fi
    
    # Cleanup old backups
    if [[ "$skip_cleanup" != "true" ]]; then
        cleanup_old_backups
    fi
    
    success "Smart Campus Assistant backup completed successfully!"
    send_notification "Backup completed successfully" "success"
}

# Run main function
main "$@"
