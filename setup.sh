#!/bin/bash

echo "================================================"
echo "  SAVERA - Smart Financial Tracker"
echo "  Setup Script"
echo "================================================"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18+"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js 18+ required. Current: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Check PostgreSQL
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL CLI not found. Make sure PostgreSQL is running."
fi

echo ""
echo "================================================"
echo "  Setting up Backend..."
echo "================================================"
cd backend

if [ ! -f ".env" ]; then
    cp .env.example .env
    echo "📄 Created backend/.env from .env.example"
    echo "⚠️  Please edit backend/.env with your PostgreSQL credentials!"
    echo ""
fi

echo "📦 Installing backend dependencies..."
npm install

echo "🔧 Generating Prisma client..."
npm run prisma:generate

echo ""
echo "================================================"
echo "  Setting up Frontend..."
echo "================================================"
cd ../frontend

if [ ! -f ".env.local" ]; then
    cp .env.local.example .env.local
    echo "📄 Created frontend/.env.local"
fi

echo "📦 Installing frontend dependencies..."
npm install

echo ""
echo "================================================"
echo "  ✅ Setup Complete!"
echo "================================================"
echo ""
echo "Next steps:"
echo ""
echo "1. Edit backend/.env with your database URL:"
echo "   DATABASE_URL=\"postgresql://user:password@localhost:5432/savera_db\""
echo ""
echo "2. Run database migrations:"
echo "   cd backend && npm run prisma:migrate"
echo ""
echo "3. Seed demo data:"
echo "   cd backend && npm run prisma:seed"
echo ""
echo "4. Start backend (terminal 1):"
echo "   cd backend && npm run dev"
echo ""
echo "5. Start frontend (terminal 2):"
echo "   cd frontend && npm run dev"
echo ""
echo "6. Open browser: http://localhost:3000"
echo ""
echo "Demo accounts:"
echo "   Admin:   admin@savera.app / admin123"
echo "   Student: student@savera.app / student123"
echo "   Parent:  parent@savera.app / parent123"
echo ""
