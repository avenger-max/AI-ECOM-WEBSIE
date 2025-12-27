# API Testing Guide

## Quick Start

### 1. Set up environment variables
Create a `.env` file in the BACKEND directory and add:
```env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5173
MONGO_URI=mongodb://localhost:27017/ai-ecommerce
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=30d
OPENAI_API_KEY=sk-your-openai-api-key-here
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
RAZORPAY_KEY_ID=rzp_test_your_key_id
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start MongoDB
Make sure MongoDB is running locally or use MongoDB Atlas.

### 4. Seed the database (optional)
```bash
node seeder.js
```

This will create:
- Admin user: `admin@ecommerce.com` / `admin123`
- Test user: `john@example.com` / `user123`
- Sample products

### 5. Start the server
```bash
npm run dev
```

Server will run on `http://localhost:5000`

---

## Testing with Postman/Thunder Client

### Base URL
```
http://localhost:5000/api
```

### Common Headers
```
Content-Type: application/json
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## API Test Flow

### Step 1: Register/Login

**Register New User**
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Test User",
  "email": "test@example.com",
  "password": "password123"
}
```

**Login**
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@ecommerce.com",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**📝 Copy the token for subsequent requests**

---

### Step 2: Products

**Get All Products**
```http
GET /api/products?page=1&limit=10&category=Electronics
```

**Get Single Product**
```http
GET /api/products/:productId
```

**Search Products**
```http
GET /api/products?search=iphone&minPrice=500&maxPrice=1500&sortBy=price_asc
```

**Create Product (Admin Only)**
```http
POST /api/products
Authorization: Bearer YOUR_ADMIN_TOKEN
Content-Type: application/json

{
  "name": "Test Product",
  "description": "Product description here",
  "price": 99.99,
  "category": "Electronics",
  "brand": "TestBrand",
  "stock": 100,
  "images": [
    {
      "url": "https://via.placeholder.com/500",
      "alt": "Product image"
    }
  ],
  "features": ["Feature 1", "Feature 2"],
  "tags": ["tag1", "tag2"]
}
```

---

### Step 3: Orders

**Create Order**
```http
POST /api/orders
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "orderItems": [
    {
      "product": "PRODUCT_ID_HERE",
      "name": "Product Name",
      "quantity": 2,
      "price": 99.99,
      "image": "https://via.placeholder.com/100"
    }
  ],
  "shippingAddress": {
    "fullName": "John Doe",
    "phone": "1234567890",
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  },
  "paymentMethod": "stripe",
  "shippingPrice": 10
}
```

**Get My Orders**
```http
GET /api/orders/my/orders
Authorization: Bearer YOUR_TOKEN
```

**Initiate Payment**
```http
POST /api/orders/:orderId/payment
Authorization: Bearer YOUR_TOKEN
```

**Verify Payment (Stripe)**
```http
POST /api/orders/:orderId/verify-payment
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "paymentIntentId": "pi_xxxxxxxxxxxxx"
}
```

---

### Step 4: Reviews

**Create Review**
```http
POST /api/reviews
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "productId": "PRODUCT_ID_HERE",
  "rating": 5,
  "title": "Great product!",
  "comment": "I love this product. Highly recommended!"
}
```

**Get Product Reviews**
```http
GET /api/reviews/product/:productId?page=1&limit=10&sortBy=helpful
```

**Mark Review as Helpful**
```http
POST /api/reviews/:reviewId/helpful
Authorization: Bearer YOUR_TOKEN
```

---

### Step 5: AI Features

**Get AI Recommendations**
```http
GET /api/ai/recommendations?useAI=true&limit=10
Authorization: Bearer YOUR_TOKEN
```

**Get Review Summary**
```http
GET /api/ai/reviews/summary/:productId
```

**Get Review Insights**
```http
GET /api/ai/reviews/insights/:productId
```

**Shopping Assistant**
```http
POST /api/ai/assistant
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "question": "What are the best laptops for programming?",
  "context": {
    "category": "Electronics"
  }
}
```

**Track User Activity**
```http
POST /api/ai/track-activity
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "type": "view",
  "productId": "PRODUCT_ID_HERE",
  "category": "Electronics"
}
```

---

### Step 6: Admin Routes

**Get Dashboard Stats**
```http
GET /api/admin/dashboard/stats
Authorization: Bearer YOUR_ADMIN_TOKEN
```

**Get Sales Analytics**
```http
GET /api/admin/analytics/sales?period=month
Authorization: Bearer YOUR_ADMIN_TOKEN
```

**Get All Users**
```http
GET /api/admin/users?page=1&limit=20
Authorization: Bearer YOUR_ADMIN_TOKEN
```

**Update Order Status**
```http
PUT /api/admin/orders/:orderId/status
Authorization: Bearer YOUR_ADMIN_TOKEN
Content-Type: application/json

{
  "status": "shipped",
  "trackingNumber": "TRACK123456",
  "carrier": "FedEx"
}
```

---

## Common Query Parameters

### Products
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 12)
- `search` - Search term
- `category` - Filter by category
- `brand` - Filter by brand
- `minPrice` - Minimum price
- `maxPrice` - Maximum price
- `minRating` - Minimum rating
- `inStock` - Filter in stock items (true/false)
- `sortBy` - Sort by: price_asc, price_desc, rating, newest, popular

### Orders
- `page` - Page number
- `limit` - Items per page
- `status` - Filter by status
- `paymentStatus` - Filter by payment status

### Reviews
- `page` - Page number
- `limit` - Items per page
- `rating` - Filter by rating (1-5)
- `verified` - Filter verified purchases (true/false)
- `sortBy` - Sort by: newest, helpful, rating_high, rating_low

---

## Response Status Codes

- `200` - OK (Success)
- `201` - Created (Resource created successfully)
- `400` - Bad Request (Invalid input)
- `401` - Unauthorized (Not authenticated)
- `403` - Forbidden (Not authorized)
- `404` - Not Found (Resource not found)
- `500` - Internal Server Error

---

## Testing Tips

1. **Always get a fresh token** after login
2. **Copy product IDs** from GET requests to use in orders/reviews
3. **Test admin routes** with admin token
4. **Test user routes** with regular user token
5. **Check the logs folder** for detailed error information
6. **Use the seeder** to reset data: `node seeder.js`
7. **Clear data**: `node seeder.js -d`

---

## Troubleshooting

### MongoDB Connection Issues
- Make sure MongoDB is running
- Check MONGO_URI in .env file
- For MongoDB Atlas, whitelist your IP

### JWT Token Errors
- Token expired: Login again
- Invalid token: Check if token is correctly copied
- No token: Add Authorization header

### OpenAI API Errors
- Check if OPENAI_API_KEY is valid
- AI features will fallback to standard algorithms if OpenAI fails

### Payment Errors
- Use Stripe/Razorpay test keys
- Check if payment gateway is properly configured
- COD (Cash on Delivery) works without configuration

---

## Sample cURL Commands

**Login**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@ecommerce.com","password":"admin123"}'
```

**Get Products**
```bash
curl http://localhost:5000/api/products
```

**Create Order (replace TOKEN and PRODUCT_ID)**
```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "orderItems": [{
      "product": "PRODUCT_ID",
      "name": "Test Product",
      "quantity": 1,
      "price": 99.99,
      "image": "https://via.placeholder.com/100"
    }],
    "shippingAddress": {
      "fullName": "Test User",
      "phone": "1234567890",
      "street": "123 Test St",
      "city": "Test City",
      "state": "TS",
      "zipCode": "12345",
      "country": "USA"
    },
    "paymentMethod": "cod",
    "shippingPrice": 10
  }'
```

---

Happy Testing! 🚀
