#!/bin/bash

echo "🚀 Setting up MC Server Site for local development..."
echo

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "⚠️  Docker is not running. Please start Docker first."
    echo "   You can start Docker Desktop or run: sudo systemctl start docker"
    exit 1
fi

# Start PostgreSQL in Docker if not already running
if ! docker ps | grep -q postgres; then
    echo "🐘 Starting PostgreSQL database..."
    docker run --name mcserver-postgres -d \
        -e POSTGRES_USER=postgres \
        -e POSTGRES_PASSWORD=password \
        -e POSTGRES_DB=mcserver_dev \
        -p 5432:5432 \
        postgres:15-alpine
    echo "   Database will be available at localhost:5432"
    echo "   Waiting 5 seconds for database to start..."
    sleep 5
else
    echo "✅ PostgreSQL is already running"
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Set up database
echo "🗃️  Setting up database schema and seed data..."
npm run db:push
npm run db:seed

echo
echo "🎉 Setup complete! You can now:"
echo
echo "   npm run dev        # Start the development server"
echo "   npm run db:studio  # Open Prisma Studio to view data"
echo
echo "📍 The app will be available at: http://localhost:3001"
echo "🧪 Test user: test@example.com"
echo "💳 Mock payments are enabled - no real charges will occur"
echo
echo "⚡ To stop the database: docker stop mcserver-postgres"