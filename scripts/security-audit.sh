#!/bin/bash

# Smart Campus Assistant - Security Audit Script
# This script performs comprehensive security checks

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
LOG_FILE="$PROJECT_ROOT/logs/security-audit.log"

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

# 1. Dependency Security Audit
audit_dependencies() {
    log "🔍 Auditing dependencies for security vulnerabilities..."
    
    cd "$PROJECT_ROOT"
    
    # Check for known vulnerabilities
    if command -v npm &> /dev/null; then
        log "Running npm audit..."
        npm audit --audit-level=moderate > "$PROJECT_ROOT/logs/npm-audit.log" 2>&1 || true
        
        # Check for high/critical vulnerabilities
        if grep -q "high\|critical" "$PROJECT_ROOT/logs/npm-audit.log"; then
            warning "High or critical vulnerabilities found in dependencies"
            echo "Check logs/npm-audit.log for details"
        else
            success "No high or critical vulnerabilities found in dependencies"
        fi
    else
        warning "npm not found, skipping dependency audit"
    fi
}

# 2. Docker Security Audit
audit_docker() {
    log "🐳 Auditing Docker configuration for security issues..."
    
    cd "$PROJECT_ROOT"
    
    # Check Dockerfile for security best practices
    if [[ -f "Dockerfile.backend" ]]; then
        log "Checking backend Dockerfile..."
        
        # Check for root user
        if grep -q "USER root" Dockerfile.backend; then
            warning "Backend Dockerfile runs as root user"
        else
            success "Backend Dockerfile uses non-root user"
        fi
        
        # Check for latest base image
        if grep -q "FROM node:latest" Dockerfile.backend; then
            warning "Backend Dockerfile uses 'latest' tag"
        else
            success "Backend Dockerfile uses specific version tag"
        fi
        
        # Check for unnecessary packages
        if grep -q "apt-get install" Dockerfile.backend; then
            warning "Backend Dockerfile installs additional packages"
        fi
    fi
    
    if [[ -f "Dockerfile.frontend" ]]; then
        log "Checking frontend Dockerfile..."
        
        # Check for root user
        if grep -q "USER root" Dockerfile.frontend; then
            warning "Frontend Dockerfile runs as root user"
        else
            success "Frontend Dockerfile uses non-root user"
        fi
    fi
    
    # Check docker-compose for security issues
    if [[ -f "docker-compose.yml" ]]; then
        log "Checking docker-compose configuration..."
        
        # Check for exposed ports
        if grep -q "ports:" docker-compose.yml; then
            warning "Docker Compose exposes ports to host"
        fi
        
        # Check for privileged mode
        if grep -q "privileged: true" docker-compose.yml; then
            error "Docker Compose uses privileged mode"
        else
            success "Docker Compose does not use privileged mode"
        fi
    fi
}

# 3. Environment Variables Security
audit_environment() {
    log "🔐 Auditing environment variables for security issues..."
    
    cd "$PROJECT_ROOT"
    
    # Check for hardcoded secrets
    if [[ -f ".env" ]]; then
        log "Checking .env file for security issues..."
        
        # Check for weak passwords
        if grep -q "password.*123\|password.*admin\|password.*test" .env; then
            error "Weak passwords found in .env file"
        else
            success "No obvious weak passwords found in .env file"
        fi
        
        # Check for default secrets
        if grep -q "your_.*_here\|change_me\|default" .env; then
            warning "Default or placeholder values found in .env file"
        else
            success "No default values found in .env file"
        fi
    else
        warning ".env file not found"
    fi
    
    # Check for secrets in code
    log "Scanning code for potential secrets..."
    
    # Check for hardcoded API keys
    if grep -r -i "api.*key.*=" src/ server/ 2>/dev/null | grep -v "process.env" | grep -v "your_.*_here"; then
        warning "Potential hardcoded API keys found in code"
    else
        success "No hardcoded API keys found in code"
    fi
    
    # Check for hardcoded passwords
    if grep -r -i "password.*=" src/ server/ 2>/dev/null | grep -v "process.env" | grep -v "your_.*_here"; then
        warning "Potential hardcoded passwords found in code"
    else
        success "No hardcoded passwords found in code"
    fi
}

# 4. SSL/TLS Configuration Audit
audit_ssl() {
    log "🔒 Auditing SSL/TLS configuration..."
    
    cd "$PROJECT_ROOT"
    
    # Check SSL certificate
    if [[ -f "ssl/cert.pem" ]]; then
        log "Checking SSL certificate..."
        
        # Check certificate expiration
        if command -v openssl &> /dev/null; then
            cert_expiry=$(openssl x509 -in ssl/cert.pem -noout -enddate | cut -d= -f2)
            cert_date=$(date -d "$cert_expiry" +%s)
            current_date=$(date +%s)
            days_until_expiry=$(( (cert_date - current_date) / 86400 ))
            
            if [[ $days_until_expiry -lt 30 ]]; then
                warning "SSL certificate expires in $days_until_expiry days"
            else
                success "SSL certificate is valid for $days_until_expiry days"
            fi
        else
            warning "OpenSSL not found, cannot check certificate"
        fi
    else
        warning "SSL certificate not found"
    fi
    
    # Check nginx SSL configuration
    if [[ -f "nginx.conf" ]]; then
        log "Checking nginx SSL configuration..."
        
        # Check for strong ciphers
        if grep -q "ssl_ciphers.*HIGH" nginx.conf; then
            success "Nginx uses strong SSL ciphers"
        else
            warning "Nginx SSL cipher configuration may be weak"
        fi
        
        # Check for SSL protocols
        if grep -q "ssl_protocols.*TLSv1.2" nginx.conf; then
            success "Nginx uses secure SSL protocols"
        else
            warning "Nginx SSL protocol configuration may be insecure"
        fi
    fi
}

# 5. Database Security Audit
audit_database() {
    log "🗄️ Auditing database security configuration..."
    
    cd "$PROJECT_ROOT"
    
    # Check database connection string
    if [[ -f ".env" ]]; then
        if grep -q "DATABASE_URL" .env; then
            db_url=$(grep "DATABASE_URL" .env | cut -d= -f2)
            
            # Check for weak database password
            if echo "$db_url" | grep -q "password\|123\|admin"; then
                warning "Database URL may contain weak password"
            else
                success "Database URL appears secure"
            fi
            
            # Check for SSL in database connection
            if echo "$db_url" | grep -q "sslmode=require"; then
                success "Database connection requires SSL"
            else
                warning "Database connection may not require SSL"
            fi
        fi
    fi
    
    # Check for database backup encryption
    if [[ -d "backups" ]]; then
        log "Checking database backup security..."
        
        # Check if backups are encrypted
        backup_files=$(find backups -name "*.sql" -o -name "*.dump" 2>/dev/null | head -5)
        if [[ -n "$backup_files" ]]; then
            warning "Database backups found without encryption"
        else
            success "No unencrypted database backups found"
        fi
    fi
}

# 6. File Permissions Audit
audit_permissions() {
    log "📁 Auditing file permissions..."
    
    cd "$PROJECT_ROOT"
    
    # Check for world-writable files
    world_writable=$(find . -type f -perm -002 2>/dev/null | grep -v node_modules | grep -v .git)
    if [[ -n "$world_writable" ]]; then
        warning "World-writable files found:"
        echo "$world_writable"
    else
        success "No world-writable files found"
    fi
    
    # Check for files with sensitive permissions
    sensitive_files=$(find . -name "*.env*" -o -name "*.key" -o -name "*.pem" 2>/dev/null)
    for file in $sensitive_files; do
        perms=$(stat -c "%a" "$file" 2>/dev/null || stat -f "%A" "$file" 2>/dev/null)
        if [[ "$perms" == "644" || "$perms" == "600" ]]; then
            success "File $file has secure permissions ($perms)"
        else
            warning "File $file has potentially insecure permissions ($perms)"
        fi
    done
}

# 7. Network Security Audit
audit_network() {
    log "🌐 Auditing network security configuration..."
    
    cd "$PROJECT_ROOT"
    
    # Check for exposed ports
    if [[ -f "docker-compose.yml" ]]; then
        exposed_ports=$(grep -A 5 "ports:" docker-compose.yml | grep -o "[0-9]*:[0-9]*" | cut -d: -f1)
        for port in $exposed_ports; do
            if [[ "$port" == "80" || "$port" == "443" ]]; then
                success "Port $port is appropriately exposed (HTTP/HTTPS)"
            else
                warning "Port $port is exposed to host"
            fi
        done
    fi
    
    # Check for CORS configuration
    if grep -r -i "cors" src/ server/ 2>/dev/null | grep -q "origin.*\*"; then
        warning "CORS may be configured to allow all origins"
    else
        success "CORS configuration appears secure"
    fi
}

# 8. Log Security Audit
audit_logs() {
    log "📝 Auditing log security..."
    
    cd "$PROJECT_ROOT"
    
    # Check for sensitive information in logs
    if [[ -d "logs" ]]; then
        log "Checking logs for sensitive information..."
        
        # Check for passwords in logs
        if grep -r -i "password" logs/ 2>/dev/null | grep -v "password.*=" | grep -v "password.*:"; then
            warning "Potential passwords found in logs"
        else
            success "No obvious passwords found in logs"
        fi
        
        # Check for API keys in logs
        if grep -r -i "api.*key" logs/ 2>/dev/null; then
            warning "Potential API keys found in logs"
        else
            success "No obvious API keys found in logs"
        fi
    fi
}

# 9. Generate Security Report
generate_report() {
    log "📊 Generating security audit report..."
    
    local report_file="$PROJECT_ROOT/logs/security-audit-report.txt"
    
    cat > "$report_file" << EOF
Smart Campus Assistant - Security Audit Report
=============================================

Audit Date: $(date)
Auditor: Security Audit Script
Version: 1.0.0

SUMMARY
-------
This report contains the results of a comprehensive security audit
of the Smart Campus Assistant application.

RECOMMENDATIONS
---------------
1. Regularly update dependencies to address security vulnerabilities
2. Use strong, unique passwords for all accounts
3. Enable SSL/TLS for all communications
4. Implement proper access controls and authentication
5. Regularly review and rotate API keys and secrets
6. Monitor logs for suspicious activity
7. Keep all software components up to date
8. Implement proper backup encryption
9. Use least privilege principle for file permissions
10. Regularly test security configurations

DETAILED FINDINGS
-----------------
See individual log files for detailed findings:
- npm-audit.log: Dependency vulnerability scan results
- security-audit.log: Complete audit log

NEXT STEPS
----------
1. Review all warnings and errors in this report
2. Address critical security issues immediately
3. Implement recommended security measures
4. Schedule regular security audits
5. Update security documentation

For questions or concerns about this audit, contact the security team.

EOF

    success "Security audit report generated: $report_file"
}

# Main audit function
main() {
    log "🔒 Starting Smart Campus Assistant security audit..."
    
    # Parse command line arguments
    local audit_deps=true
    local audit_docker=true
    local audit_env=true
    local audit_ssl=true
    local audit_db=true
    local audit_perms=true
    local audit_network=true
    local audit_logs=true
    
    while [[ $# -gt 0 ]]; do
        case $1 in
            --skip-deps)
                audit_deps=false
                shift
                ;;
            --skip-docker)
                audit_docker=false
                shift
                ;;
            --skip-env)
                audit_env=false
                shift
                ;;
            --skip-ssl)
                audit_ssl=false
                shift
                ;;
            --skip-db)
                audit_db=false
                shift
                ;;
            --skip-perms)
                audit_perms=false
                shift
                ;;
            --skip-network)
                audit_network=false
                shift
                ;;
            --skip-logs)
                audit_logs=false
                shift
                ;;
            --help)
                echo "Usage: $0 [OPTIONS]"
                echo "Options:"
                echo "  --skip-deps      Skip dependency audit"
                echo "  --skip-docker    Skip Docker audit"
                echo "  --skip-env       Skip environment audit"
                echo "  --skip-ssl       Skip SSL audit"
                echo "  --skip-db        Skip database audit"
                echo "  --skip-perms     Skip permissions audit"
                echo "  --skip-network   Skip network audit"
                echo "  --skip-logs      Skip logs audit"
                echo "  --help          Show this help message"
                exit 0
                ;;
            *)
                error "Unknown option: $1"
                exit 1
                ;;
        esac
    done
    
    # Execute audit steps
    if [[ "$audit_deps" == "true" ]]; then
        audit_dependencies
    fi
    
    if [[ "$audit_docker" == "true" ]]; then
        audit_docker
    fi
    
    if [[ "$audit_env" == "true" ]]; then
        audit_environment
    fi
    
    if [[ "$audit_ssl" == "true" ]]; then
        audit_ssl
    fi
    
    if [[ "$audit_db" == "true" ]]; then
        audit_database
    fi
    
    if [[ "$audit_perms" == "true" ]]; then
        audit_permissions
    fi
    
    if [[ "$audit_network" == "true" ]]; then
        audit_network
    fi
    
    if [[ "$audit_logs" == "true" ]]; then
        audit_logs
    fi
    
    generate_report
    
    success "Security audit completed successfully!"
    log "Check logs/security-audit-report.txt for detailed results"
}

# Run main function
main "$@"
