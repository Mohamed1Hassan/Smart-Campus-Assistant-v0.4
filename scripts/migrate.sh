#!/bin/bash

# Smart Campus Assistant - Database Migration Script
# This script handles database migrations for production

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
LOG_FILE="$PROJECT_ROOT/logs/migrate.log"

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
    
    local max_attempts=30
    local attempt=1
    
    while [[ $attempt -le $max_attempts ]]; do
        if docker-compose exec -T db pg_isready -U postgres &>/dev/null; then
            success "Database connection established"
            return 0
        fi
        log "Waiting for database... ($attempt/$max_attempts)"
        sleep 2
        attempt=$((attempt + 1))
    done
    
    error "Database is not ready after $max_attempts attempts"
}

# Backup database before migration
backup_database() {
    log "Creating database backup before migration..."
    
    local backup_name="pre_migration_$(date +%Y%m%d_%H%M%S)"
    local backup_path="$PROJECT_ROOT/backups/$backup_name.sql"
    
    mkdir -p "$PROJECT_ROOT/backups"
    
    # Create database backup
    docker-compose exec -T db pg_dump -U postgres -d student_management > "$backup_path"
    
    if [[ -f "$backup_path" ]]; then
        success "Database backup created at $backup_path"
    else
        error "Failed to create database backup"
    fi
}

# Run Prisma migrations
run_prisma_migrations() {
    log "Running Prisma database migrations..."
    
    # Generate Prisma client
    log "Generating Prisma client..."
    docker-compose exec backend npx prisma generate
    
    # Deploy migrations
    log "Deploying database migrations..."
    docker-compose exec backend npx prisma migrate deploy
    
    success "Prisma migrations completed successfully"
}

# Seed database
seed_database() {
    log "Seeding database with initial data..."
    
    # Check if seed script exists
    if [[ -f "$PROJECT_ROOT/scripts/seed.js" ]]; then
        docker-compose exec backend node scripts/seed.js
        success "Database seeded successfully"
    else
        warning "No seed script found, skipping database seeding"
    fi
}

# Verify migration
verify_migration() {
    log "Verifying migration results..."
    
    # Check database schema
    log "Checking database schema..."
    docker-compose exec -T db psql -U postgres -d student_management -c "\dt" > /dev/null
    
    # Check if all tables exist
    local tables=("users" "courses" "course_enrollments" "schedules" "attendance_records" "qr_codes" "notifications" "notification_settings" "chat_sessions" "chat_messages")
    
    for table in "${tables[@]}"; do
        if docker-compose exec -T db psql -U postgres -d student_management -c "SELECT 1 FROM $table LIMIT 1;" &>/dev/null; then
            success "Table $table is accessible"
        else
            warning "Table $table might not be properly migrated"
        fi
    done
    
    success "Migration verification completed"
}

# Create database indexes
create_indexes() {
    log "Creating database indexes for performance..."
    
    # Performance indexes
    local indexes=(
        "CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);"
        "CREATE INDEX IF NOT EXISTS idx_users_university_id ON users(university_id);"
        "CREATE INDEX IF NOT EXISTS idx_courses_professor_id ON courses(professor_id);"
        "CREATE INDEX IF NOT EXISTS idx_course_enrollments_student_id ON course_enrollments(student_id);"
        "CREATE INDEX IF NOT EXISTS idx_course_enrollments_course_id ON course_enrollments(course_id);"
        "CREATE INDEX IF NOT EXISTS idx_schedules_course_id ON schedules(course_id);"
        "CREATE INDEX IF NOT EXISTS idx_schedules_professor_id ON schedules(professor_id);"
        "CREATE INDEX IF NOT EXISTS idx_attendance_records_student_id ON attendance_records(student_id);"
        "CREATE INDEX IF NOT EXISTS idx_attendance_records_course_id ON attendance_records(course_id);"
        "CREATE INDEX IF NOT EXISTS idx_attendance_records_marked_at ON attendance_records(marked_at);"
        "CREATE INDEX IF NOT EXISTS idx_qr_codes_course_id ON qr_codes(course_id);"
        "CREATE INDEX IF NOT EXISTS idx_qr_codes_expires_at ON qr_codes(expires_at);"
        "CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);"
        "CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);"
        "CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_id ON chat_sessions(user_id);"
        "CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id ON chat_messages(session_id);"
    )
    
    for index in "${indexes[@]}"; do
        docker-compose exec -T db psql -U postgres -d student_management -c "$index" &>/dev/null || warning "Failed to create index"
    done
    
    success "Database indexes created successfully"
}

# Update database statistics
update_statistics() {
    log "Updating database statistics..."
    
    docker-compose exec -T db psql -U postgres -d student_management -c "ANALYZE;"
    
    success "Database statistics updated"
}

# Main migration function
main() {
    log "Starting Smart Campus Assistant database migration..."
    
    # Create logs directory
    mkdir -p "$PROJECT_ROOT/logs"
    
    # Parse command line arguments
    local skip_backup=false
    local skip_seed=false
    local skip_indexes=false
    
    while [[ $# -gt 0 ]]; do
        case $1 in
            --skip-backup)
                skip_backup=true
                shift
                ;;
            --skip-seed)
                skip_seed=true
                shift
                ;;
            --skip-indexes)
                skip_indexes=true
                shift
                ;;
            --help)
                echo "Usage: $0 [OPTIONS]"
                echo "Options:"
                echo "  --skip-backup   Skip database backup before migration"
                echo "  --skip-seed     Skip database seeding"
                echo "  --skip-indexes  Skip creating database indexes"
                echo "  --help         Show this help message"
                exit 0
                ;;
            *)
                error "Unknown option: $1"
                ;;
        esac
    done
    
    # Execute migration steps
    check_database_connection
    
    if [[ "$skip_backup" != "true" ]]; then
        backup_database
    fi
    
    run_prisma_migrations
    
    if [[ "$skip_seed" != "true" ]]; then
        seed_database
    fi
    
    if [[ "$skip_indexes" != "true" ]]; then
        create_indexes
    fi
    
    update_statistics
    verify_migration
    
    success "Smart Campus Assistant database migration completed successfully!"
    log "Database is ready for production use"
}

# Run main function
main "$@"
