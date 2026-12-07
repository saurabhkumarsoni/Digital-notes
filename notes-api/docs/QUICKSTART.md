# Quick Start Guide - Notes API

## Prerequisites

- **Node.js** 18+ (recommended: 22+)
- **MongoDB** 7+ (or use Docker Compose)
- **npm** 8+
- **Docker** (optional, for containerized development)

---

## Option 1: Local Development (Without Docker)

### 1. Install Dependencies

```bash
cd notes-api
npm install
```

### 2. Configure Environment

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your values
# Minimum required:
# - MONGO_URI=mongodb://127.0.0.1:27017/notesapp
# - JWT_SECRET=your-secret-key-at-least-32-characters-long
```

### 3. Start MongoDB Locally

```bash
# Option A: Use system MongoDB
mongod --dbpath=/path/to/data

# Option B: Use Docker for MongoDB only
docker run -d -p 27017:27017 --name notes-mongodb mongo:7
```

### 4. Run Development Server

```bash
npm run dev
```

The API will be available at:
- **API:** http://localhost:5000
- **Swagger Docs:** http://localhost:5000/api-docs
- **Health Check:** http://localhost:5000/health

---

## Option 2: Docker Compose (Recommended)

### 1. Configure Environment

```bash
# Review docker-compose.yml
# Default settings work out of the box
```

### 2. Start All Services

```bash
docker-compose up -d
```

This starts:
- **MongoDB** on port 27017
- **Notes API** on port 5000

### 3. View Logs

```bash
# View all logs
docker-compose logs -f

# View API logs only
docker-compose logs -f notes-api
```

### 4. Stop Services

```bash
docker-compose down
```

---

## Seed Demo Data

### Create Demo Users

```bash
npm run seed:demo-users
```

This creates:
- **Admin User:** demo.admin@notes.local / [password from .env]
- **Regular User:** demo.user@notes.local / [password from .env]

### Create Sample Notes

```bash
npm run seed
```

Creates sample notes for the demo user.

---

## Testing the API

### Using Swagger UI

1. Open http://localhost:5000/api-docs
2. Click "Authorize" button
3. Register a new user or login
4. Copy the JWT token
5. Enter `Bearer <your-token>` in the authorization dialog
6. Try the endpoints!

### Using cURL

**Register:**
```bash
curl -X POST http://localhost:5000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "firstName": "Test",
    "lastName": "User",
    "userId": "testuser"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Create Note:**
```bash
curl -X POST http://localhost:5000/api/notes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{
    "name": "My First Note",
    "content": "This is the note content"
  }'
```

**List Notes:**
```bash
curl http://localhost:5000/api/notes \
  -H "Authorization: Bearer <your-token>"
```

---

## Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Watch mode for TDD
npm run test:watch
```

---

## Code Quality

### Linting

```bash
# Check for issues
npm run lint

# Auto-fix issues
npm run lint:fix
```

### Formatting

```bash
# Check formatting
npm run format:check

# Auto-format
npm run format
```

---

## Building for Production

### 1. Build TypeScript

```bash
npm run build
```

Output: `dist/` directory

### 2. Set Production Environment

```bash
# .env
NODE_ENV=production
PORT=5000
MONGO_URI=mongodb://your-production-db/notesapp
JWT_SECRET=your-very-secure-production-secret-key
LOG_LEVEL=warn
```

### 3. Start Production Server

```bash
npm start
```

### 4. Using Docker (Production)

```bash
# Build image
docker build -t notes-api:1.0 .

# Run container
docker run -d \
  -p 5000:5000 \
  -e MONGO_URI="mongodb://your-db/notesapp" \
  -e JWT_SECRET="your-secret" \
  -e NODE_ENV="production" \
  --name notes-api \
  notes-api:1.0

# Or use docker-compose
docker-compose -f docker-compose.prod.yml up -d
```

---

## Health Checks

### Liveness Check
```bash
curl http://localhost:5000/health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2024-12-01T12:00:00.000Z",
  "uptime": 123.456
}
```

### Readiness Check
```bash
curl http://localhost:5000/ready
```

Response:
```json
{
  "status": "ready",
  "checks": {
    "database": "connected",
    "memory": "45/128 MB"
  },
  "timestamp": "2024-12-01T12:00:00.000Z"
}
```

---

## Troubleshooting

### Port Already in Use

```bash
# Find process using port 5000
lsof -i :5000  # Mac/Linux
netstat -ano | findstr :5000  # Windows

# Kill the process or change PORT in .env
```

### MongoDB Connection Error

```bash
# Check MongoDB is running
docker ps | grep mongo

# Check connection string in .env
# Default: mongodb://127.0.0.1:27017/notesapp
```

### Module Not Found

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Test Failures

```bash
# Clear Jest cache
npx jest --clearCache
npm test
```

### Docker Issues

```bash
# Stop all containers
docker-compose down

# Remove volumes (WARNING: deletes data)
docker-compose down -v

# Rebuild containers
docker-compose up -d --build
```

---

## Directory Structure

```
notes-api/
├── config/           # Configuration (DB, Swagger, Environment)
├── controllers/      # Request handlers
├── middleware/       # Auth, validation, security, logging
├── models/          # Mongoose schemas
├── routes/          # Route definitions
├── services/        # Business logic
├── utils/           # Logger, helpers
├── validators/      # Zod schemas
├── tests/           # Unit and integration tests
├── docs/            # Documentation
├── uploads/         # File uploads
└── dist/            # Compiled JavaScript (after build)
```

---

## Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NODE_ENV` | No | `development` | Environment mode |
| `PORT` | No | `5000` | Server port |
| `MONGO_URI` | Yes | - | MongoDB connection string |
| `JWT_SECRET` | Yes | - | JWT signing secret (min 32 chars) |
| `CLIENT_ORIGIN` | No | `http://localhost:4200` | CORS allowed origins (comma-separated) |
| `LOG_LEVEL` | No | `info` | Logging level (error/warn/info/debug) |
| `RATE_LIMIT_WINDOW_MS` | No | `900000` | Rate limit window (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | No | `100` | Max requests per window |

---

## API Endpoints Summary

### Authentication
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - Login
- `GET /api/users/profile` - Get profile (auth required)
- `PUT /api/users/profile` - Update profile (auth required)
- `POST /api/users/profile/image` - Upload profile image (auth required)

### Notes
- `POST /api/notes` - Create note (auth required)
- `GET /api/notes` - List notes with filters (auth required)
- `GET /api/notes/:id` - Get note by ID (auth required)
- `PUT /api/notes/:id` - Update note (auth required)
- `DELETE /api/notes/:id` - Delete note (auth required)

### Admin
- `GET /api/admin/users` - List all users (admin only)
- `GET /api/admin/users/:id` - Get user by ID (admin only)
- `PUT /api/admin/users/:id` - Update user (admin only)
- `DELETE /api/admin/users/:id` - Delete user (admin only)
- `GET /api/admin/notes` - List all notes (admin only)

### Health
- `GET /health` - Liveness check
- `GET /ready` - Readiness check

---

## Next Steps

1. ✅ **Review Swagger Docs:** http://localhost:5000/api-docs
2. ✅ **Create a test user** via POST /api/users/register
3. ✅ **Create some notes** via POST /api/notes
4. ✅ **Run the test suite:** `npm test`
5. 📝 **Proceed to Phase 1** for rich text editing, tags, and folders

---

## Getting Help

- **Swagger UI:** Interactive API documentation at `/api-docs`
- **Health Checks:** `/health` and `/ready` for monitoring
- **Logs:** Check `logs/` directory in production mode
- **Tests:** Run `npm test` to verify everything works

---

**Happy Coding! 🚀**
