# GranaPay Quick Start Guide

> Get GranaPay running locally in under 5 minutes! ⚡

## Prerequisites

Before you begin, ensure you have:
- ✅ **Docker Desktop** installed and **running**
- ✅ **Node.js 18+** installed (you have v25.3.0)
- ✅ **npm** installed (you have v11.7.0)

## 🚀 Option 1: Automated Setup (Recommended)

### macOS/Linux

```bash
# Navigate to project root
cd /Users/work/playground/katurdays/vibe-katurday

# Run the setup script
./start-db.sh
```

This script will:
1. ✅ Check if Docker is running
2. ✅ Start PostgreSQL with PostGIS
3. ✅ Create .env file with generated JWT_SECRET
4. ✅ Run database migrations
5. ✅ Display next steps

### Windows

```cmd
# Navigate to project root
cd C:\path\to\vibe-katurday

# Run the setup script
start-db.bat
```

## 🔧 Option 2: Manual Setup

### Step 1: Start Database

```bash
# Make sure Docker Desktop is running first!

cd docker
docker-compose up -d

# Verify it's running
docker ps | grep granapay-db
```

Expected output:
```
granapay-db   postgis/postgis:15-3.3   Up   0.0.0.0:5432->5432/tcp
```

### Step 2: Configure Backend

```bash
cd backend

# Create environment file
cp .env.example .env

# Generate a secure JWT secret
openssl rand -base64 32

# Edit .env and paste the generated secret
nano .env  # or use your preferred editor

# Update this line:
JWT_SECRET=<paste-your-generated-secret-here>
```

### Step 3: Run Migrations

```bash
# Still in backend/
npm run db:migrate
```

Expected output:
```
Batch 1 ran the following migrations:
001_initial_schema.ts
```

### Step 4: Start Backend Server

```bash
# Still in backend/
npm run dev
```

Expected output:
```
🚀 Server running on http://localhost:3000
📍 Environment: development
✅ Database connected successfully
```

### Step 5: Start Frontend (New Terminal)

```bash
cd frontend
npm start
```

Expected output:
```
Application bundle generation complete.
Watch mode enabled. Watching for file changes...

** Angular Live Development Server is listening on localhost:4200 **
```

## ✅ Verification

### Test Backend

Open a new terminal:

```bash
# Health check
curl http://localhost:3000/health
# {"status":"ok","timestamp":"2026-01-17T..."}

# API info
curl http://localhost:3000/api
# {"name":"GranaPay API","version":"1.0.0","status":"operational"}

# Test a protected endpoint (should return 401)
curl http://localhost:3000/api/wallet/balance
# {"status":"error","code":"UNAUTHORIZED","message":"No token provided"}
```

### Test Frontend

1. Open browser to http://localhost:4200
2. You should see the default Angular welcome page
3. Open DevTools Console - should have no errors
4. Check Network tab - should see service worker registration

### Test Database

```bash
# Connect to database
docker exec -it granapay-db psql -U granapay

# Inside psql:
# Check PostGIS
SELECT PostGIS_Version();

# List all tables
\dt

# Check users table structure
\d users

# Exit
\q
```

## 🛑 Troubleshooting

### Docker Not Running

**Error**: `Cannot connect to the Docker daemon`

**Solution**: 
1. Open Docker Desktop application
2. Wait for the green "Running" indicator
3. Try the setup script again

### Port 5432 Already in Use

**Error**: `Bind for 0.0.0.0:5432 failed: port is already allocated`

**Solution**:
```bash
# Check what's using port 5432
lsof -i :5432

# Stop existing PostgreSQL service (macOS)
brew services stop postgresql

# Or kill the process
kill -9 <PID>
```

### JWT_SECRET Not Set

**Error**: `Invalid environment variables: JWT_SECRET: String must contain at least 32 character(s)`

**Solution**:
```bash
cd backend

# Generate a secure secret
openssl rand -base64 32

# Add to .env file
echo "JWT_SECRET=$(openssl rand -base64 32)" >> .env
```

### Migration Fails

**Error**: `relation "users" already exists`

**Solution**:
```bash
cd backend

# Rollback and re-run
npm run db:rollback
npm run db:migrate
```

### Frontend Build Error (Tailwind)

**Error**: `PostCSS plugin has moved to a separate package`

**Solution**: Already fixed in Phase 1! We're using Tailwind CSS v3.

## 📋 Useful Commands

### Database Management

```bash
# View logs
docker logs -f granapay-db

# Stop database
docker-compose down

# Reset database (WARNING: deletes all data)
docker-compose down -v
docker-compose up -d
cd ../backend && npm run db:migrate
```

### Development

```bash
# Backend hot reload (watches for changes)
cd backend && npm run dev

# Frontend with live reload
cd frontend && npm start

# Run tests
cd backend && npm test
cd frontend && npm test

# Check code quality
cd backend && npm run lint
```

## 🎯 What's Working

After successful setup, you have:

✅ PostgreSQL database with PostGIS running  
✅ All tables created (users, accounts, transactions, etc.)  
✅ Backend API server with:
- Health check endpoint
- Placeholder auth routes
- JWT authentication middleware (ready for Phase 2)
- Error handling

✅ Frontend Angular PWA with:
- Tailwind CSS theming
- Core services (API, Auth)
- HTTP interceptors
- Service worker (in production builds)

## ❌ What's NOT Implemented Yet

These will be added in Phase 2:

❌ User registration/login  
❌ Password hashing  
❌ Token generation  
❌ Balance queries  
❌ Transaction history  
❌ Internal transfers  
❌ Crypto deposit monitoring  
❌ Withdrawal processing  

## 🔜 Next Steps

Now that your environment is running:

1. **Explore the Code**:
   - Check out `backend/src/routes/` for API structure
   - Look at `frontend/src/app/core/` for services
   - Review `backend/migrations/` for database schema

2. **Read Documentation**:
   - `docs/PHASE1-COMPLETE.md` - Setup summary
   - `docs/implementation-plan-phase1-setup.md` - Detailed plan
   - `AGENTS.md` - AI agent guidelines

3. **Start Phase 2**:
   - Implement user authentication
   - Build ledger operations
   - Add crypto integration

## 📞 Need Help?

- Check the troubleshooting section above
- Review error logs: `docker logs granapay-db`
- Inspect backend console output
- Check browser DevTools console

---

**Ready to build!** 🚀  
All systems operational. Happy coding!
