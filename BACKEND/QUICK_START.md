# 🚀 Quick Start Guide

## Prerequisites Checklist
- ✅ Node.js v16+ installed
- ✅ MongoDB installed (local) OR MongoDB Atlas account
- ✅ Code editor (VS Code recommended)
- ✅ Postman/Thunder Client for API testing (optional)

---

## Installation (5 minutes)

### Step 1: Navigate to Backend Directory
```bash
cd AI-RECOM-ECOM-APP/BACKEND
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment
```bash
# Copy the example env file
cp .env.example .env

# Edit .env file with your details
```

**Minimum required configuration:**
```env
MONGO_URI=mongodb://localhost:27017/ai-ecommerce
JWT_SECRET=my_super_secret_key_change_in_production
```

**Optional for full features:**
```env
OPENAI_API_KEY=sk-your-openai-key    # For AI features
STRIPE_SECRET_KEY=sk_test_xxx         # For Stripe payments
RAZORPAY_KEY_ID=rzp_test_xxx          # For Razorpay payments
```

### Step 4: Start MongoDB
**If using local MongoDB:**
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

**If using MongoDB Atlas:**
- Create account at mongodb.com/cloud/atlas
- Create cluster
- Get connection string
- Update MONGO_URI in .env

### Step 5: Seed Database (Optional)
```bash
node seeder.js
```

This creates:
- 3 sample users (1 admin, 2 regular users)
- 6 sample products across different categories

**Default Login Credentials:**
```
Admin:
  Email: admin@ecommerce.com
  Password: admin123

User:
  Email: john@example.com
  Password: user123
```

### Step 6: Start Server
```bash
npm run dev
```

You should see:
```
✅ MongoDB Connected: localhost
🚀 Server running in development mode on port 5000
```

---

## Testing Your Setup (2 minutes)

### Test 1: Health Check
Open browser and visit:
```
http://localhost:5000/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-12-23T..."
}
```

### Test 2: Get Products
```
http://localhost:5000/api/products
```

Should return list of products (if seeded)

### Test 3: Login (Using Postman/Thunder Client)
```http
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "admin@ecommerce.com",
  "password": "admin123"
}
```

Expected: JWT token in response

---

## Your First API Calls

### 1. Register New User
```http
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Your Name",
  "email": "you@example.com",
  "password": "password123"
}
```

### 2. Login
```http
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "you@example.com",
  "password": "password123"
}
```

**💾 Save the token from response!**

### 3. Get Your Profile (Protected Route)
```http
GET http://localhost:5000/api/auth/profile
Authorization: Bearer YOUR_TOKEN_HERE
```

### 4. Browse Products
```http
GET http://localhost:5000/api/products?category=Electronics&sortBy=price_asc
```

### 5. Get AI Recommendations (if OpenAI configured)
```http
GET http://localhost:5000/api/ai/recommendations?limit=5
Authorization: Bearer YOUR_TOKEN_HERE
```

---

## Common Issues & Solutions

### ❌ MongoDB Connection Failed
**Error:** `MongoDB connection failed`

**Solutions:**
1. Check if MongoDB is running: `mongod --version`
2. Verify MONGO_URI in .env
3. For Atlas: Whitelist your IP address
4. Check firewall settings

### ❌ Port Already in Use
**Error:** `Port 5000 is already in use`

**Solutions:**
1. Change PORT in .env to 5001 or another port
2. Kill process using port 5000:
   ```bash
   # Windows
   netstat -ano | findstr :5000
   taskkill /PID <PID> /F

   # macOS/Linux
   lsof -ti:5000 | xargs kill
   ```

### ❌ JWT Token Invalid
**Error:** `Invalid token`

**Solutions:**
1. Login again to get fresh token
2. Check Authorization header format: `Bearer YOUR_TOKEN`
3. Verify JWT_SECRET matches in .env

### ❌ OpenAI Features Not Working
**Error:** `AI service unavailable`

**Solutions:**
1. Add valid OPENAI_API_KEY in .env
2. Check OpenAI API credits
3. AI features will fallback to standard algorithms if OpenAI unavailable

---

## Project Structure Overview

```
BACKEND/
├── config/          ← External service configurations
├── controllers/     ← Request handlers
├── models/          ← Database schemas
├── routes/          ← API endpoints
├── middleware/      ← Auth, validation, errors
├── services/        ← Business logic
├── utils/           ← Helper functions
├── app.js          ← Express setup
└── server.js       ← Entry point
```

---

## Available Scripts

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start

# Seed database
node seeder.js

# Clear database
node seeder.js -d
```

---

## Next Steps

### 1. Explore the API
- Read `API_TESTING_GUIDE.md` for detailed API documentation
- Import Postman collection (if created)
- Test all endpoints

### 2. Understand Architecture
- Read `ARCHITECTURE.md` for detailed architecture explanation
- Review code comments
- Understand data flow

### 3. Customize for Your Needs
- Modify schemas in `models/`
- Add new endpoints in `routes/` and `controllers/`
- Extend AI features in `services/`

### 4. Frontend Integration
- Use the JWT token for authenticated requests
- Build React/Vue/Angular frontend
- Connect to `http://localhost:5000/api`

### 5. Deploy to Production
- Read deployment section in `README.md`
- Configure production environment variables
- Choose hosting platform (Heroku, AWS, DigitalOcean)

---

## Useful Commands

### MongoDB
```bash
# Connect to MongoDB shell
mongo

# Show databases
show dbs

# Use database
use ai-ecommerce

# Show collections
show collections

# Find all users
db.users.find()

# Find all products
db.products.find()
```

### Testing with curl
```bash
# Test health endpoint
curl http://localhost:5000/health

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@ecommerce.com","password":"admin123"}'

# Get products
curl http://localhost:5000/api/products
```

---

## API Endpoints Quick Reference

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/auth/register` | POST | No | Register user |
| `/api/auth/login` | POST | No | Login user |
| `/api/auth/profile` | GET | Yes | Get profile |
| `/api/products` | GET | No | List products |
| `/api/products/:id` | GET | No | Get product |
| `/api/orders` | POST | Yes | Create order |
| `/api/orders/my/orders` | GET | Yes | My orders |
| `/api/reviews` | POST | Yes | Add review |
| `/api/ai/recommendations` | GET | Yes | Get recommendations |
| `/api/admin/dashboard/stats` | GET | Admin | Dashboard stats |

**Full list:** See `API_TESTING_GUIDE.md`

---

## Documentation Files

1. **README.md** - Main documentation
2. **API_TESTING_GUIDE.md** - API testing guide
3. **ARCHITECTURE.md** - Architecture deep dive
4. **QUICK_START.md** - This file

---

## Support & Resources

### Documentation
- Express.js: https://expressjs.com/
- MongoDB: https://docs.mongodb.com/
- Mongoose: https://mongoosejs.com/
- OpenAI API: https://platform.openai.com/docs

### Community
- Stack Overflow
- GitHub Issues
- Discord/Slack communities

---

## Tips for Success

1. **Start Simple**
   - Get basic auth working first
   - Then add products and orders
   - Finally integrate AI features

2. **Test Frequently**
   - Test each endpoint after creation
   - Use Postman collections
   - Check logs for errors

3. **Read the Code**
   - Code is well-commented
   - Follow data flow
   - Understand patterns

4. **Customize Gradually**
   - Start with provided structure
   - Modify one thing at a time
   - Test after each change

5. **Use Logging**
   - Check console output
   - Review log files in `logs/`
   - Add your own logs for debugging

---

## Congratulations! 🎉

You now have a fully functional AI-powered e-commerce backend!

**What you can do:**
✅ User authentication & authorization
✅ Product management with search & filters
✅ Order processing with payments
✅ Review system with ratings
✅ AI-powered recommendations
✅ AI review summarization
✅ Admin dashboard with analytics

**Ready to build something amazing!** 🚀

---

**Need help?** Check the other documentation files or review the code comments.

**Happy Coding!** 💻
