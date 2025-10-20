#!/bin/bash

# Smart Campus Assistant - SSL Certificate Setup Script
# This script sets up SSL certificates using Let's Encrypt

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
SSL_DIR="$PROJECT_ROOT/ssl"
LOG_FILE="$PROJECT_ROOT/logs/ssl-setup.log"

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

# Create necessary directories
mkdir -p "$PROJECT_ROOT/logs"
mkdir -p "$SSL_DIR"

# 1. Install Certbot
install_certbot() {
    log "📦 Installing Certbot..."
    
    if command -v certbot &> /dev/null; then
        success "Certbot is already installed"
        return 0
    fi
    
    # Update package list
    sudo apt update
    
    # Install Certbot
    sudo apt install -y certbot
    
    success "Certbot installed successfully"
}

# 2. Generate Self-Signed Certificate (for testing)
generate_self_signed() {
    local domain="$1"
    
    if [[ -z "$domain" ]]; then
        domain="localhost"
    fi
    
    log "🔐 Generating self-signed certificate for $domain..."
    
    # Generate private key
    openssl genrsa -out "$SSL_DIR/key.pem" 2048
    
    # Generate certificate signing request
    openssl req -new -key "$SSL_DIR/key.pem" -out "$SSL_DIR/cert.csr" -subj "/C=US/ST=State/L=City/O=Organization/CN=$domain"
    
    # Generate self-signed certificate
    openssl x509 -req -days 365 -in "$SSL_DIR/cert.csr" -signkey "$SSL_DIR/key.pem" -out "$SSL_DIR/cert.pem"
    
    # Set proper permissions
    chmod 600 "$SSL_DIR/key.pem"
    chmod 644 "$SSL_DIR/cert.pem"
    
    # Clean up CSR
    rm "$SSL_DIR/cert.csr"
    
    success "Self-signed certificate generated for $domain"
}

# 3. Obtain Let's Encrypt Certificate
obtain_letsencrypt_certificate() {
    local domain="$1"
    local email="$2"
    
    if [[ -z "$domain" ]]; then
        error "Domain not specified"
        return 1
    fi
    
    if [[ -z "$email" ]]; then
        error "Email not specified"
        return 1
    fi
    
    log "🔐 Obtaining Let's Encrypt certificate for $domain..."
    
    # Stop nginx to free up port 80
    log "Stopping nginx to free up port 80..."
    docker-compose stop frontend || true
    
    # Obtain certificate using standalone mode
    sudo certbot certonly \
        --standalone \
        --non-interactive \
        --agree-tos \
        --email "$email" \
        -d "$domain" \
        --expand
    
    # Copy certificates to project directory
    log "Copying certificates to project directory..."
    sudo cp "/etc/letsencrypt/live/$domain/fullchain.pem" "$SSL_DIR/cert.pem"
    sudo cp "/etc/letsencrypt/live/$domain/privkey.pem" "$SSL_DIR/key.pem"
    
    # Set proper permissions
    sudo chown $USER:$USER "$SSL_DIR/cert.pem" "$SSL_DIR/key.pem"
    chmod 644 "$SSL_DIR/cert.pem"
    chmod 600 "$SSL_DIR/key.pem"
    
    success "Let's Encrypt certificate obtained for $domain"
    
    # Restart nginx
    log "Restarting nginx..."
    docker-compose up -d frontend
}

# 4. Setup Certificate Renewal
setup_certificate_renewal() {
    local domain="$1"
    
    if [[ -z "$domain" ]]; then
        error "Domain not specified"
        return 1
    fi
    
    log "⏰ Setting up certificate renewal..."
    
    # Create renewal script
    cat > "$PROJECT_ROOT/scripts/renew-ssl.sh" << EOF
#!/bin/bash

# SSL Certificate Renewal Script
set -e

DOMAIN="$domain"
PROJECT_ROOT="$PROJECT_ROOT"
SSL_DIR="$SSL_DIR"

echo "Renewing SSL certificate for \$DOMAIN..."

# Stop nginx
docker-compose -f "\$PROJECT_ROOT/docker-compose.yml" stop frontend

# Renew certificate
certbot renew --standalone --non-interactive

# Copy new certificates
cp "/etc/letsencrypt/live/\$DOMAIN/fullchain.pem" "\$SSL_DIR/cert.pem"
cp "/etc/letsencrypt/live/\$DOMAIN/privkey.pem" "\$SSL_DIR/key.pem"

# Set permissions
chown \$USER:\$USER "\$SSL_DIR/cert.pem" "\$SSL_DIR/key.pem"
chmod 644 "\$SSL_DIR/cert.pem"
chmod 600 "\$SSL_DIR/key.pem"

# Restart nginx
docker-compose -f "\$PROJECT_ROOT/docker-compose.yml" up -d frontend

echo "SSL certificate renewed successfully"
EOF
    
    chmod +x "$PROJECT_ROOT/scripts/renew-ssl.sh"
    
    # Add cron job for automatic renewal
    log "Adding cron job for automatic renewal..."
    
    # Check if cron job already exists
    if ! crontab -l 2>/dev/null | grep -q "renew-ssl.sh"; then
        # Add cron job to run twice daily
        (crontab -l 2>/dev/null; echo "0 2,14 * * * $PROJECT_ROOT/scripts/renew-ssl.sh >> $PROJECT_ROOT/logs/ssl-renewal.log 2>&1") | crontab -
        success "Cron job added for automatic certificate renewal"
    else
        success "Cron job already exists for certificate renewal"
    fi
}

# 5. Test SSL Configuration
test_ssl_configuration() {
    local domain="$1"
    
    if [[ -z "$domain" ]]; then
        domain="localhost"
    fi
    
    log "🧪 Testing SSL configuration..."
    
    # Check if certificates exist
    if [[ ! -f "$SSL_DIR/cert.pem" || ! -f "$SSL_DIR/key.pem" ]]; then
        error "SSL certificates not found"
        return 1
    fi
    
    # Check certificate validity
    log "Checking certificate validity..."
    if openssl x509 -in "$SSL_DIR/cert.pem" -text -noout &>/dev/null; then
        success "Certificate is valid"
    else
        error "Certificate is invalid"
        return 1
    fi
    
    # Check certificate expiration
    local expiry_date=$(openssl x509 -in "$SSL_DIR/cert.pem" -noout -enddate | cut -d= -f2)
    local expiry_timestamp=$(date -d "$expiry_date" +%s)
    local current_timestamp=$(date +%s)
    local days_until_expiry=$(( (expiry_timestamp - current_timestamp) / 86400 ))
    
    log "Certificate expires in $days_until_expiry days"
    
    if [[ $days_until_expiry -lt 30 ]]; then
        warning "Certificate expires in less than 30 days"
    else
        success "Certificate has sufficient time until expiration"
    fi
    
    # Test SSL connection
    log "Testing SSL connection..."
    if [[ "$domain" == "localhost" ]]; then
        # Test local connection
        if openssl s_client -connect localhost:443 -servername localhost < /dev/null 2>/dev/null | grep -q "Verify return code: 0"; then
            success "SSL connection test passed"
        else
            warning "SSL connection test failed (expected for self-signed certificate)"
        fi
    else
        # Test remote connection
        if openssl s_client -connect "$domain:443" -servername "$domain" < /dev/null 2>/dev/null | grep -q "Verify return code: 0"; then
            success "SSL connection test passed"
        else
            warning "SSL connection test failed"
        fi
    fi
}

# 6. Configure Nginx for SSL
configure_nginx_ssl() {
    local domain="$1"
    
    if [[ -z "$domain" ]]; then
        domain="localhost"
    fi
    
    log "⚙️ Configuring Nginx for SSL..."
    
    # Update nginx configuration
    cat > "$PROJECT_ROOT/nginx-ssl.conf" << EOF
events {
    worker_connections 1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    # Logging
    log_format main '\$remote_addr - \$remote_user [\$time_local] "\$request" '
                    '\$status \$body_bytes_sent "\$http_referer" '
                    '"\$http_user_agent" "\$http_x_forwarded_for"';

    access_log /var/log/nginx/access.log main;
    error_log /var/log/nginx/error.log warn;

    # Basic settings
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;
    client_max_body_size 10M;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types
        text/plain
        text/css
        text/xml
        text/javascript
        application/json
        application/javascript
        application/xml+rss
        application/atom+xml
        image/svg+xml;

    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Referrer-Policy "strict-origin-when-cross-origin";

    # Rate limiting
    limit_req_zone \$binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone \$binary_remote_addr zone=login:10m rate=5r/m;

    # Upstream servers
    upstream backend {
        server backend:3000;
    }

    # HTTP to HTTPS redirect
    server {
        listen 80;
        server_name $domain;
        return 301 https://\$server_name\$request_uri;
    }

    # HTTPS server
    server {
        listen 443 ssl http2;
        server_name $domain;

        # SSL configuration
        ssl_certificate /etc/nginx/ssl/cert.pem;
        ssl_certificate_key /etc/nginx/ssl/key.pem;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
        ssl_prefer_server_ciphers off;
        ssl_session_cache shared:SSL:10m;
        ssl_session_timeout 10m;

        # Security headers for HTTPS
        add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

        # Static files
        location /static/ {
            alias /usr/share/nginx/html/assets/;
            expires 1y;
            add_header Cache-Control "public, immutable";
        }

        # API routes with rate limiting
        location /api/ {
            limit_req zone=api burst=20 nodelay;
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade \$http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host \$host;
            proxy_set_header X-Real-IP \$remote_addr;
            proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto \$scheme;
            proxy_cache_bypass \$http_upgrade;
            proxy_read_timeout 300s;
            proxy_connect_timeout 75s;
        }

        # Authentication routes with stricter rate limiting
        location /api/auth/ {
            limit_req zone=login burst=5 nodelay;
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade \$http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host \$host;
            proxy_set_header X-Real-IP \$remote_addr;
            proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto \$scheme;
            proxy_cache_bypass \$http_upgrade;
        }

        # Health check endpoint
        location /health {
            proxy_pass http://backend;
            access_log off;
        }

        # Main application
        location / {
            root /usr/share/nginx/html;
            index index.html;
            try_files \$uri \$uri/ /index.html;
        }

        # Error pages
        error_page 404 /index.html;
        error_page 500 502 503 504 /50x.html;
        
        location = /50x.html {
            root /usr/share/nginx/html;
        }
    }
}
EOF
    
    success "Nginx SSL configuration created"
}

# 7. Setup CDN Configuration
setup_cdn() {
    local domain="$1"
    local cdn_url="$2"
    
    if [[ -z "$domain" ]]; then
        error "Domain not specified"
        return 1
    fi
    
    log "🌐 Setting up CDN configuration..."
    
    # Create CDN configuration
    cat > "$PROJECT_ROOT/cdn-config.json" << EOF
{
  "domain": "$domain",
  "cdn_url": "$cdn_url",
  "static_assets": {
    "js": {
      "path": "/static/js/",
      "cache_control": "public, max-age=31536000, immutable"
    },
    "css": {
      "path": "/static/css/",
      "cache_control": "public, max-age=31536000, immutable"
    },
    "images": {
      "path": "/static/images/",
      "cache_control": "public, max-age=2592000"
    },
    "fonts": {
      "path": "/static/fonts/",
      "cache_control": "public, max-age=31536000, immutable"
    }
  },
  "compression": {
    "gzip": true,
    "brotli": true
  },
  "security": {
    "cors": {
      "allowed_origins": ["https://$domain"],
      "allowed_methods": ["GET", "POST", "PUT", "DELETE"],
      "allowed_headers": ["Content-Type", "Authorization"]
    }
  }
}
EOF
    
    success "CDN configuration created"
}

# Main function
main() {
    log "🔐 Smart Campus Assistant SSL Setup"
    
    # Parse command line arguments
    case "${1:-}" in
        "self-signed")
            generate_self_signed "$2"
            configure_nginx_ssl "$2"
            test_ssl_configuration "$2"
            ;;
        "letsencrypt")
            if [[ -z "$2" || -z "$3" ]]; then
                error "Usage: $0 letsencrypt DOMAIN EMAIL"
                exit 1
            fi
            install_certbot
            obtain_letsencrypt_certificate "$2" "$3"
            setup_certificate_renewal "$2"
            configure_nginx_ssl "$2"
            test_ssl_configuration "$2"
            ;;
        "renew")
            if [[ -z "$2" ]]; then
                error "Usage: $0 renew DOMAIN"
                exit 1
            fi
            setup_certificate_renewal "$2"
            ;;
        "test")
            test_ssl_configuration "$2"
            ;;
        "cdn")
            if [[ -z "$2" ]]; then
                error "Usage: $0 cdn DOMAIN [CDN_URL]"
                exit 1
            fi
            setup_cdn "$2" "$3"
            ;;
        "help"|"--help"|"-h")
            echo "Usage: $0 COMMAND [OPTIONS]"
            echo ""
            echo "Commands:"
            echo "  self-signed [DOMAIN]     Generate self-signed certificate"
            echo "  letsencrypt DOMAIN EMAIL Obtain Let's Encrypt certificate"
            echo "  renew DOMAIN            Setup certificate renewal"
            echo "  test [DOMAIN]           Test SSL configuration"
            echo "  cdn DOMAIN [CDN_URL]    Setup CDN configuration"
            echo "  help                    Show this help message"
            echo ""
            echo "Examples:"
            echo "  $0 self-signed localhost"
            echo "  $0 letsencrypt example.com admin@example.com"
            echo "  $0 test example.com"
            echo "  $0 cdn example.com https://cdn.example.com"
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
