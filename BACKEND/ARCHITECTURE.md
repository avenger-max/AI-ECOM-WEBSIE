# Backend Architecture Documentation

## 📋 Table of Contents
1. [Overview](#overview)
2. [Folder Structure](#folder-structure)
3. [Architecture Pattern](#architecture-pattern)
4. [Data Flow](#data-flow)
5. [Key Components](#key-components)
6. [Best Practices](#best-practices)

---

## Overview

This backend follows a **Model-View-Controller (MVC)** architecture pattern with additional service and middleware layers for better separation of concerns and maintainability.

**Tech Stack:**
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (JSON Web Tokens)
- **AI:** OpenAI API
- **Payments:** Stripe & Razorpay
- **Logging:** Winston

---

## Folder Structure

```
BACKEND/
│
├── config/              # Configuration files
│   ├── db.js           # MongoDB connection setup
│   ├── openai.js       # OpenAI client initialization
│   └── payment.js      # Payment gateway configuration
│
├── controllers/        # Request handlers (Controller layer)
│   ├── authController.js       # Authentication & user management
│   ├── productController.js    # Product CRUD operations
│   ├── orderController.js      # Order management
│   ├── reviewController.js     # Review system
│   ├── aiController.js         # AI features
│   └── adminController.js      # Admin dashboard
│
├── models/             # Database schemas (Model layer)
│   ├── User.js         # User schema with auth methods
│   ├── Product.js      # Product schema with virtuals
│   ├── Order.js        # Order schema with calculations
│   ├── Review.js       # Review schema with ratings
│   └── Recommendation.js # User activity tracking
│
├── routes/             # API route definitions
│   ├── authRoutes.js   # /api/auth/*
│   ├── productRoutes.js # /api/products/*
│   ├── orderRoutes.js  # /api/orders/*
│   ├── reviewRoutes.js # /api/reviews/*
│   ├── aiRoutes.js     # /api/ai/*
│   └── adminRoutes.js  # /api/admin/*
│
├── middleware/         # Custom middleware
│   ├── authMiddleware.js   # JWT verification
│   ├── roleMiddleware.js   # Role-based access control
│   └── errorMiddleware.js  # Error handling
│
├── services/           # Business logic layer
│   ├── recommendationService.js  # AI recommendation engine
│   ├── reviewSummaryService.js   # Review summarization
│   └── paymentService.js         # Payment processing
│
├── utils/              # Helper functions
│   ├── generateToken.js  # JWT token generation
│   └── logger.js         # Winston logger configuration
│
├── uploads/            # File upload directory
│   └── .gitkeep
│
├── logs/               # Application logs (auto-created)
│   ├── error.log
│   ├── combined.log
│   ├── exceptions.log
│   └── rejections.log
│
├── app.js              # Express app configuration
├── server.js           # Server entry point
├── seeder.js           # Database seeder script
├── package.json        # Dependencies and scripts
├── .env.example        # Environment variables template
├── .gitignore          # Git ignore rules
├── README.md           # Main documentation
└── API_TESTING_GUIDE.md # API testing guide
```

---

## Architecture Pattern

### MVC + Services Pattern

```
┌─────────────┐
│   Client    │
└──────┬──────┘
       │
       ↓
┌─────────────────────────────────┐
│         Routes Layer            │  ← Define endpoints
│  (authRoutes, productRoutes)    │
└──────────────┬──────────────────┘
               │
               ↓
┌─────────────────────────────────┐
│      Middleware Layer           │  ← Auth, validation, error handling
│  (authMiddleware, roleMiddleware)│
└──────────────┬──────────────────┘
               │
               ↓
┌─────────────────────────────────┐
│      Controller Layer           │  ← Request handling, response formatting
│  (authController, productController)│
└──────────────┬──────────────────┘
               │
               ↓
┌─────────────────────────────────┐
│      Services Layer             │  ← Business logic, external APIs
│  (recommendationService, paymentService)│
└──────────────┬──────────────────┘
               │
               ↓
┌─────────────────────────────────┐
│      Model Layer (DB)           │  ← Data access, validation
│  (User, Product, Order)         │
└─────────────────────────────────┘
```

---

## Data Flow

### Example: User Registration Flow

```
1. Client sends POST request to /api/auth/register
   ↓
2. Route (authRoutes.js) receives request
   ↓
3. Request goes to authController.registerUser()
   ↓
4. Controller validates input
   ↓
5. Controller calls User.create() (Model)
   ↓
6. Model validates data, hashes password (pre-save hook)
   ↓
7. User saved to MongoDB
   ↓
8. Controller generates JWT token (utils/generateToken)
   ↓
9. Controller sends response with user data & token
   ↓
10. Client receives response
```

### Example: AI Recommendation Flow

```
1. Client requests GET /api/ai/recommendations
   ↓
2. authMiddleware verifies JWT token
   ↓
3. aiController.getRecommendations() called
   ↓
4. Controller calls recommendationService.getAIRecommendations()
   ↓
5. Service retrieves user activity from Recommendation model
   ↓
6. Service calls OpenAI API (config/openai)
   ↓
7. Service queries Product model for recommendations
   ↓
8. Service returns recommended products to controller
   ↓
9. Controller formats and sends response
   ↓
10. Client receives recommendations
```

---

## Key Components

### 1. Configuration Layer (`config/`)

**Purpose:** Centralize all external service configurations

- **db.js:** MongoDB connection with error handling
- **openai.js:** OpenAI client with fallback mechanisms
- **payment.js:** Stripe & Razorpay initialization

**Benefits:**
- Single source of truth for configurations
- Easy to switch between services
- Graceful degradation if services unavailable

---

### 2. Models (`models/`)

**Purpose:** Define data structure and business rules

**Key Features:**
- Schema validation
- Virtual properties
- Instance methods
- Static methods
- Pre/Post hooks
- Indexes for performance

**Example - User Model:**
```javascript
- Password hashing (pre-save hook)
- Password comparison method
- Safe object transformation (removes password)
- Find by credentials static method
```

---

### 3. Controllers (`controllers/`)

**Purpose:** Handle HTTP requests and responses

**Responsibilities:**
- Validate request data
- Call appropriate services/models
- Format responses
- Handle errors with try-catch
- Return appropriate HTTP status codes

**Best Practices:**
- Keep controllers thin
- Don't include business logic
- Use async/await with express-async-handler
- Return consistent response format

---

### 4. Services (`services/`)

**Purpose:** Encapsulate complex business logic

**When to use services:**
- External API calls (OpenAI, payments)
- Complex algorithms (recommendations)
- Multi-model operations
- Reusable business logic

**Example - recommendationService:**
- Analyzes user behavior
- Generates personalized recommendations
- Falls back to trending products
- Caches results (optional)

---

### 5. Middleware (`middleware/`)

**Purpose:** Process requests before reaching controllers

**Types:**

**Authentication Middleware (`authMiddleware.js`):**
- Verifies JWT tokens
- Attaches user to request object
- Handles token expiration

**Role Middleware (`roleMiddleware.js`):**
- Checks user roles (admin/user)
- Restricts access to protected routes
- Validates resource ownership

**Error Middleware (`errorMiddleware.js`):**
- Catches all errors
- Formats error responses
- Logs errors
- Different behavior for dev/production

---

### 6. Routes (`routes/`)

**Purpose:** Define API endpoints and map to controllers

**Structure:**
```javascript
router.METHOD('path', [middleware], controller);
```

**Common patterns:**
- Public routes (no middleware)
- Protected routes (require authentication)
- Admin routes (require admin role)
- Optional auth (works with or without token)

---

### 7. Utilities (`utils/`)

**Purpose:** Reusable helper functions

**generateToken.js:**
- Creates JWT tokens
- Token verification
- Token decoding

**logger.js:**
- Winston logger configuration
- Multiple log levels
- File-based logging
- Console logging for development

---

## Best Practices

### 1. Error Handling
✅ **DO:**
- Use try-catch with async/await
- Use express-async-handler for routes
- Create custom error classes
- Log all errors

❌ **DON'T:**
- Ignore errors silently
- Return generic error messages
- Expose stack traces in production

### 2. Security
✅ **DO:**
- Hash passwords with bcrypt
- Use JWT for authentication
- Validate and sanitize all inputs
- Implement rate limiting
- Use HTTPS in production

❌ **DON'T:**
- Store passwords in plain text
- Trust client-side validation
- Expose sensitive data in responses
- Use weak JWT secrets

### 3. Database
✅ **DO:**
- Use indexes for frequently queried fields
- Implement pagination
- Use projections to limit returned fields
- Handle connection errors gracefully

❌ **DON'T:**
- Return entire collections without pagination
- Query in loops (N+1 problem)
- Forget to close connections

### 4. Code Organization
✅ **DO:**
- Follow MVC pattern
- Keep functions small and focused
- Use meaningful variable names
- Comment complex logic
- Write self-documenting code

❌ **DON'T:**
- Mix business logic with route handlers
- Create god objects/functions
- Duplicate code
- Skip documentation

### 5. API Design
✅ **DO:**
- Use RESTful conventions
- Return consistent response formats
- Use appropriate HTTP methods
- Implement versioning
- Document all endpoints

❌ **DON'T:**
- Use GET for data modification
- Return inconsistent data structures
- Skip status codes
- Break backward compatibility

---

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "error": {
    "message": "Detailed error",
    "stack": "..." // Only in development
  }
}
```

### Paginated Response
```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "currentPage": 1,
      "totalPages": 10,
      "total": 100,
      "limit": 10
    }
  }
}
```

---

## Performance Optimization

### Database
- Use indexes on frequently queried fields
- Implement pagination
- Use select() to limit returned fields
- Use lean() for read-only queries
- Cache frequently accessed data

### API
- Implement rate limiting
- Use compression middleware
- Enable HTTP caching headers
- Optimize payload sizes

### Code
- Use async/await properly
- Avoid blocking operations
- Use streams for large data
- Implement connection pooling

---

## Monitoring & Debugging

### Logging
- Winston logs to files and console
- Different log levels (error, warn, info, debug)
- Separate error log file
- Exception and rejection handlers

### Health Checks
- `/health` endpoint for monitoring
- Database connection status
- Service availability checks

### Error Tracking
- All errors logged with stack traces
- Request details in error logs
- Production vs development error messages

---

## Scalability Considerations

### Horizontal Scaling
- Stateless design (JWT tokens)
- Session data in database, not memory
- File uploads to cloud storage
- Use load balancer

### Vertical Scaling
- Optimize database queries
- Use caching (Redis)
- Implement connection pooling
- Use CDN for static assets

### Database Scaling
- MongoDB replica sets
- Sharding for large datasets
- Read replicas for read-heavy apps

---

## Testing Strategy

### Unit Tests
- Test individual functions
- Mock external dependencies
- Test edge cases

### Integration Tests
- Test API endpoints
- Test database operations
- Test middleware

### Load Tests
- Test performance under load
- Identify bottlenecks
- Measure response times

---

## Deployment Checklist

- [ ] Set NODE_ENV to production
- [ ] Use strong JWT_SECRET
- [ ] Configure MongoDB Atlas or production DB
- [ ] Set up proper logging
- [ ] Enable CORS for frontend domain
- [ ] Configure payment webhooks
- [ ] Set up monitoring (PM2, New Relic)
- [ ] Enable HTTPS
- [ ] Set up backups
- [ ] Configure environment variables
- [ ] Set up CI/CD pipeline
- [ ] Document deployment process

---

## Additional Resources

- [Express.js Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)
- [MongoDB Performance Best Practices](https://docs.mongodb.com/manual/administration/analyzing-mongodb-performance/)
- [Node.js Security Checklist](https://blog.risingstack.com/node-js-security-checklist/)

---

**Last Updated:** December 2024
**Version:** 1.0.0
