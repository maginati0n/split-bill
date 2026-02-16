#!/bin/bash

# Bill Splitter - Production Deployment Script
# Usage: ./scripts/deploy.sh [start|stop|restart|logs|status|update]

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

cd "$PROJECT_DIR"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Functions
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_info() {
    echo -e "${YELLOW}ℹ $1${NC}"
}

check_docker() {
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed"
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed"
        exit 1
    fi
    
    print_success "Docker and Docker Compose are installed"
}

start_app() {
    print_info "Starting Bill Splitter..."
    docker-compose up -d
    print_success "Bill Splitter started successfully"
    print_info "Access the app at: http://localhost:3000"
}

stop_app() {
    print_info "Stopping Bill Splitter..."
    docker-compose down
    print_success "Bill Splitter stopped successfully"
}

restart_app() {
    print_info "Restarting Bill Splitter..."
    docker-compose restart
    print_success "Bill Splitter restarted successfully"
}

show_logs() {
    print_info "Showing logs (Ctrl+C to exit)..."
    docker-compose logs -f
}

show_status() {
    print_info "Bill Splitter Status:"
    docker-compose ps
    echo ""
    print_info "Health Check:"
    curl -s http://localhost:3000/api/health | jq . || echo "App not responding"
}

update_app() {
    print_info "Updating Bill Splitter..."
    
    # Pull latest changes (if using git)
    if [ -d .git ]; then
        print_info "Pulling latest changes..."
        git pull
    fi
    
    # Rebuild and restart
    print_info "Rebuilding containers..."
    docker-compose down
    docker-compose build --no-cache
    docker-compose up -d
    
    print_success "Bill Splitter updated successfully"
}

build_app() {
    print_info "Building Bill Splitter..."
    docker-compose build
    print_success "Build completed successfully"
}

clean_docker() {
    print_info "Cleaning up Docker resources..."
    docker-compose down -v
    docker system prune -f
    print_success "Cleanup completed"
}

# Main script
case "$1" in
    start)
        check_docker
        start_app
        ;;
    stop)
        stop_app
        ;;
    restart)
        restart_app
        ;;
    logs)
        show_logs
        ;;
    status)
        show_status
        ;;
    update)
        check_docker
        update_app
        ;;
    build)
        check_docker
        build_app
        ;;
    clean)
        clean_docker
        ;;
    *)
        echo "Bill Splitter - Deployment Script"
        echo ""
        echo "Usage: $0 {start|stop|restart|logs|status|update|build|clean}"
        echo ""
        echo "Commands:"
        echo "  start   - Start the application"
        echo "  stop    - Stop the application"
        echo "  restart - Restart the application"
        echo "  logs    - Show application logs"
        echo "  status  - Show application status"
        echo "  update  - Update and rebuild the application"
        echo "  build   - Build the Docker image"
        echo "  clean   - Clean up Docker resources"
        exit 1
        ;;
esac

exit 0
