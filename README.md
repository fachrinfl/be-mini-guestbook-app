# Mini Guestbook App - Backend API

A comprehensive Express.js TypeScript backend API for the Mini Guestbook App with PostgreSQL database, WebSocket support, and real-time analytics. Designed for event management with automatic completion, guest tracking, and comprehensive reporting.

## 🚀 Quick Start

### API Documentation

- **Swagger UI**: [https://be-mini-guestbook-app-production.up.railway.app/api-docs](https://be-mini-guestbook-app-production.up.railway.app/api-docs) (Production)
- **Health Check**: [https://be-mini-guestbook-app-production.up.railway.app/health](https://be-mini-guestbook-app-production.up.railway.app/health) (Production)
- **Frontend**: [https://fe-mini-guestbook-app-production.up.railway.app/](https://fe-mini-guestbook-app-production.up.railway.app/) (Production)

### Demo Endpoints

Test the API with these sample requests:

```bash
# Create a new event (Production)
curl -X POST https://be-mini-guestbook-app-production.up.railway.app/api/events \
  -H "Content-Type: application/json" \
  -d '{"name": "Tech Conference 2024"}'

# Get event details (Production)
curl -X GET https://be-mini-guestbook-app-production.up.railway.app/api/events/{eventId}

# Add a guest (Production)
curl -X POST https://be-mini-guestbook-app-production.up.railway.app/api/events/{eventId}/guests \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "gender": "MALE"}'

# Development endpoints (localhost:3001)
curl -X POST http://localhost:3001/api/events \
  -H "Content-Type: application/json" \
  -d '{"name": "Tech Conference 2024"}'
```

## ✨ Features

### Core Business Features

- **Event Management**: Create, view, complete, and reset events with UUID-based identification
- **Guest Management**: Add, view, and delete guests with real-time updates and validation
- **Real-time Analytics**: WebSocket-based live updates for counters, charts, and statistics
- **Auto-completion**: Automatic event completion after 24 hours with background processing
- **CSV Export**: Download comprehensive guest data as CSV files for reporting
- **Comprehensive Logging**: Detailed request/response logging with Morgan middleware

### Technical Features

- **TypeScript**: Full type safety throughout the application with strict mode
- **PostgreSQL**: Robust database with Prisma ORM and optimized queries
- **WebSocket**: Real-time communication using Socket.IO for live updates
- **API Documentation**: Interactive Swagger UI with comprehensive endpoint documentation
- **Security**: Helmet for security headers, CORS configuration, and input validation
- **Error Handling**: Centralized error handling with custom error types and logging

## 🏗️ Project Structure

```
src/
├── config/                        # Configuration files
│   └── swagger.ts                 # Swagger/OpenAPI documentation setup
├── middleware/                    # Express middleware
│   ├── errorHandler.ts           # Centralized error handling
│   └── validation.ts             # Request validation middleware
├── routes/                        # API route handlers
│   └── events.ts                 # Event and guest management routes
├── services/                      # Business logic services
│   ├── eventService.ts           # Event management business logic
│   ├── guestService.ts           # Guest management business logic
│   ├── prisma.ts                 # Prisma client configuration
│   └── websocketService.ts       # WebSocket real-time communication
├── types/                         # TypeScript type definitions
│   └── index.ts                  # API types and interfaces
└── index.ts                       # Application entry point

prisma/
└── schema.prisma                  # Database schema definition

```

### Architecture Layers

- **Presentation Layer**: Express.js routes with Swagger documentation
- **Business Logic Layer**: Service classes with comprehensive business rules
- **Data Access Layer**: Prisma ORM with PostgreSQL database
- **Real-time Layer**: Socket.IO for WebSocket communication

## 🛠️ Tech Stack

- **Runtime**: Node.js 18+ with TypeScript
- **Framework**: Express.js with custom middleware
- **Database**: PostgreSQL with Prisma ORM
- **Real-time**: Socket.IO for WebSocket communication
- **Documentation**: Swagger/OpenAPI 3.0 with interactive UI
- **Validation**: Custom validation middleware with comprehensive error handling
- **Security**: Helmet, CORS, and input sanitization

## 📋 API Endpoints

### Event Management

| Method  | Endpoint                        | Description                      | Response                    |
| ------- | ------------------------------- | -------------------------------- | --------------------------- |
| `POST`  | `/api/events`                   | Create new event                 | Event details with UUID     |
| `GET`   | `/api/events/:eventId`          | Get event details with analytics | Complete event data         |
| `PATCH` | `/api/events/:eventId/complete` | Complete event manually          | Event summary with duration |
| `POST`  | `/api/events/:eventId/reset`    | Reset all guests                 | Success confirmation        |
| `GET`   | `/api/events/:eventId/export`   | Export CSV                       | CSV file download           |

### Guest Management

| Method   | Endpoint                               | Description                 | Response                |
| -------- | -------------------------------------- | --------------------------- | ----------------------- |
| `GET`    | `/api/events/:eventId/guests`          | Get all guests for an event | Array of guest objects  |
| `POST`   | `/api/events/:eventId/guests`          | Add new guest               | Guest details with UUID |
| `DELETE` | `/api/events/:eventId/guests/:guestId` | Delete guest                | Success confirmation    |

### System Endpoints

| Method | Endpoint    | Description           | Response             |
| ------ | ----------- | --------------------- | -------------------- |
| `GET`  | `/health`   | Health check          | System status        |
| `GET`  | `/api-docs` | Swagger documentation | Interactive API docs |

### WebSocket Events

Connect to `/analytics?eventId={eventId}` for real-time updates:

- **`guest_added`**: When a new guest is added
- **`guest_removed`**: When a guest is deleted
- **`event_completed`**: When an event is completed
- **`guests_reset`**: When all guests are reset

## 🚀 Installation & Setup

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Git

### Quick Setup

1. **Clone the repository**:

```bash
git clone https://github.com/fachrinfl/be-mini-guestbook-app.git
cd be-mini-guestbook-app
```

2. **Install dependencies**:

```bash
npm install
```

3. **Set up environment variables**:

```bash
cp .env.example .env
# Edit .env with your database URL and configuration
```

4. **Set up the database**:

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed database with sample data
npm run db:seed
```

5. **Start development server**:

```bash
npm run dev
```

### Environment Configuration

Create a `.env` file with the following variables:

```env
# Database
DATABASE_URL="postgresql://user:password@host:port/database"

# Server
PORT=3001
NODE_ENV=development

# CORS
CORS_ORIGIN=http://localhost:3000

# Auto-completion (in milliseconds)
AUTO_COMPLETE_INTERVAL=3600000
```

## 🗄️ Database Schema

### Event Model

```prisma
model Event {
  id           String      @id @default(uuid())
  name         String
  startedAt    DateTime    @default(now())
  completedAt  DateTime?
  status       EventStatus @default(ACTIVE)
  guests       Guest[]
  createdAt    DateTime    @default(now())
  updatedAt    DateTime    @updatedAt
}
```

### Guest Model

```prisma
model Guest {
  id        String   @id @default(uuid())
  eventId   String
  event     Event    @relation(fields: [eventId], references: [id], onDelete: Cascade)
  name      String
  gender    Gender
  createdAt DateTime @default(now())
}
```

### Enums

```prisma
enum EventStatus {
  ACTIVE
  COMPLETED
}

enum Gender {
  MALE
  FEMALE
}
```

## 🌱 Seed Data

The application includes a comprehensive seed script that populates the database with sample data for development and testing.

### Sample Data Included

The seed script creates the following sample events:

1. **Tech Conference 2024** (Active)

   - 5 guests (3 male, 2 female)
   - Started 2 hours ago
   - Perfect for testing active event features

2. **Wedding Reception** (Completed)

   - 7 guests (3 male, 4 female)
   - Started 4 hours ago, completed 1 hour ago
   - Great for testing completed event features

3. **Company Annual Meeting** (Active)

   - 2 guests (1 male, 1 female)
   - Started 30 minutes ago
   - Good for testing recently started events

4. **Product Launch Event** (Active)

   - 0 guests
   - Started 10 minutes ago
   - Perfect for testing empty event scenarios

5. **Old Conference** (Active - Auto-completion candidate)
   - 2 guests (1 male, 1 female)
   - Started 25 hours ago
   - Will be auto-completed by the cron job

### Running Seed Data

```bash
# Seed database with sample data
npm run db:seed

# Reset database and seed (clears all data first)
npm run db:reset
```

### Seed Data Benefits

- **Development**: Quickly test all features with realistic data
- **Testing**: Consistent test data for automated tests
- **Demo**: Showcase the application with populated data
- **API Testing**: Use sample event IDs for testing endpoints

### Sample Event IDs

After seeding, you can use these event IDs for testing:

```bash
# Get all events
curl http://localhost:3001/api/events

# Get specific event details
curl http://localhost:3001/api/events/{eventId}

# Add guest to active event
curl -X POST http://localhost:3001/api/events/{eventId}/guests \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Guest", "gender": "MALE"}'
```

## 🔧 Development

### Available Scripts

```bash
# Development
npm run dev          # Start development server with hot reload
npm run build        # Build for production
npm start           # Start production server

# Database
npm run db:generate  # Generate Prisma client
npm run db:push     # Push schema to database
npm run db:studio   # Open Prisma Studio
npm run db:seed     # Seed database with sample data
npm run db:reset    # Reset database and seed with sample data

# Code Quality
npm run lint        # Run ESLint
npm run format      # Format code with Prettier
```

### Development Workflow

1. **Start the development server**:

```bash
npm run dev
```

2. **Access the API documentation**:

   - Open [http://localhost:3001/api-docs](http://localhost:3001/api-docs)
   - Test endpoints directly from the Swagger UI

3. **Monitor logs**:
   - Development server includes detailed logging
   - WebSocket connections are logged
   - Database queries are logged in development mode

### Code Structure

- **Services**: Business logic and data access
- **Routes**: API endpoint handlers with validation
- **Middleware**: Error handling and request validation
- **Types**: TypeScript interfaces and enums
- **Config**: Application configuration and Swagger setup

## 🔄 Auto-completion System

Events are automatically completed after 24 hours via a background cron job:

- **Interval**: Runs every hour (configurable via `AUTO_COMPLETE_INTERVAL`)
- **Logic**: Checks for events older than 24 hours with `ACTIVE` status
- **Actions**: Updates status to `COMPLETED` and sets `completedAt` timestamp
- **Notifications**: Broadcasts completion via WebSocket to connected clients

## 📊 Real-time Features

### WebSocket Integration

- **Connection**: Clients connect to `/analytics?eventId={eventId}`
- **Real-time Updates**: Live counters, guest lists, and analytics
- **Event Broadcasting**: Automatic updates when data changes
- **Room Management**: Clients join event-specific rooms for targeted updates

### Analytics Data

```typescript
interface AnalyticsData {
  total: number; // Total guest count
  male: number; // Male guest count
  female: number; // Female guest count
  hourly: HourlyAnalytics[]; // Hourly breakdown
  status: EventStatus; // Current event status
}
```

## 🚀 Production Deployment

### Railway Deployment

The application is deployed and running on Railway:

- **Backend URL**: [https://be-mini-guestbook-app-production.up.railway.app](https://be-mini-guestbook-app-production.up.railway.app)
- **Frontend URL**: [https://fe-mini-guestbook-app-production.up.railway.app](https://fe-mini-guestbook-app-production.up.railway.app)
- **API Documentation**: [https://be-mini-guestbook-app-production.up.railway.app/api-docs](https://be-mini-guestbook-app-production.up.railway.app/api-docs)

**Deployment Process:**

1. **Connect GitHub repository** to Railway
2. **Set environment variables** in Railway dashboard
3. **Deploy automatically** on git push to main branch

### Environment Variables for Production

```env
DATABASE_URL="postgresql://user:password@host:port/database"
PORT=3001
NODE_ENV=production
CORS_ORIGIN=https://your-frontend-domain.com
AUTO_COMPLETE_INTERVAL=3600000
```

### Database Setup

1. **Create PostgreSQL database** on Railway
2. **Update DATABASE_URL** in environment variables
3. **Run database migrations**:

```bash
npm run db:push
```

## 🔒 Security Features

- **Input Validation**: Comprehensive validation for all API inputs
- **SQL Injection Protection**: Prisma ORM with parameterized queries
- **CORS Configuration**: Configurable cross-origin resource sharing
- **Security Headers**: Helmet middleware for security headers
- **Error Handling**: Secure error responses without sensitive data exposure

## 📈 Performance Optimizations

- **Database Indexing**: Optimized indexes for event and guest queries
- **Connection Pooling**: Prisma connection pooling for database efficiency
- **WebSocket Optimization**: Efficient real-time updates with room-based broadcasting
- **Memory Management**: Proper cleanup of WebSocket connections and intervals

## 🧪 Testing

### Manual Testing

1. **Health Check**:

```bash
curl http://localhost:3001/health
```

2. **Create Event**:

```bash
curl -X POST http://localhost:3001/api/events \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Event"}'
```

3. **Add Guest**:

```bash
curl -X POST http://localhost:3001/api/events/{eventId}/guests \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "gender": "MALE"}'
```

### WebSocket Testing

Use a WebSocket client to connect to:

```
ws://localhost:3001/analytics?eventId={eventId}
```

## 📝 API Documentation

The complete API documentation is available at `/api-docs` when the server is running. It includes:

- **Interactive Testing**: Test endpoints directly from the browser
- **Request/Response Examples**: Comprehensive examples for all endpoints
- **Schema Definitions**: Detailed data models and validation rules
- **Error Codes**: Complete error response documentation

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Mini Guestbook App Backend** - Powering event management with modern technology and real-time capabilities.
