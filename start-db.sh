#!/bin/bash

# GranaPay - Database Setup Script
# This script starts the PostgreSQL database and runs migrations

set -e  # Exit on error

echo "🚀 GranaPay Database Setup"
echo "=========================="
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Error: Docker is not running!"
    echo ""
    echo "Please start Docker Desktop and try again."
    echo ""
    echo "Steps:"
    echo "  1. Open Docker Desktop application"
    echo "  2. Wait for Docker to start (green icon)"
    echo "  3. Run this script again"
    exit 1
fi

echo "✅ Docker is running"
echo ""

# Navigate to docker directory
cd "$(dirname "$0")/docker"

# Start PostgreSQL container
echo "🐘 Starting PostgreSQL with PostGIS..."
docker-compose up -d

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 5

# Check database health
MAX_ATTEMPTS=30
ATTEMPT=0

while [ $ATTEMPT -lt $MAX_ATTEMPTS ]; do
    if docker exec granapay-db pg_isready -U granapay > /dev/null 2>&1; then
        echo "✅ Database is ready!"
        break
    fi
    
    ATTEMPT=$((ATTEMPT + 1))
    echo "   Attempt $ATTEMPT/$MAX_ATTEMPTS..."
    sleep 1
done

if [ $ATTEMPT -eq $MAX_ATTEMPTS ]; then
    echo "❌ Database failed to start within timeout"
    exit 1
fi

# Verify PostGIS extension
echo ""
echo "🗺️  Verifying PostGIS extension..."
docker exec granapay-db psql -U granapay -c "SELECT PostGIS_Version();" | grep -q "POSTGIS" && echo "✅ PostGIS is enabled"

# Navigate to backend
cd ../backend

# Check if .env exists
if [ ! -f .env ]; then
    echo ""
    echo "⚙️  Creating .env file from template..."
    cp .env.example .env
    
    # Generate JWT secret
    JWT_SECRET=$(openssl rand -base64 32)
    
    # Update .env file with generated secret
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        sed -i '' "s/JWT_SECRET=.*/JWT_SECRET=$JWT_SECRET/" .env
    else
        # Linux
        sed -i "s/JWT_SECRET=.*/JWT_SECRET=$JWT_SECRET/" .env
    fi
    
    echo "✅ Generated JWT_SECRET and saved to .env"
fi

# Run migrations
echo ""
echo "📊 Running database migrations..."
npm run db:migrate

echo ""
echo "🎉 Database setup complete!"
echo ""
echo "Database Details:"
echo "  Host: localhost"
echo "  Port: 5432"
echo "  Database: granapay"
echo "  User: granapay"
echo "  Password: localdev123"
echo ""
echo "📋 Next Steps:"
echo "  1. Start backend: cd backend && npm run dev"
echo "  2. Start frontend: cd frontend && npm start"
echo ""
echo "🔗 URLs:"
echo "  Frontend: http://localhost:4200"
echo "  Backend:  http://localhost:3000"
echo "  Health:   http://localhost:3000/health"
echo ""
