# AI-Powered E-commerce Backend

A production-ready Node.js + Express backend for an AI-powered e-commerce platform with MongoDB, featuring intelligent product recommendations, AI review summarization, and comprehensive order management.

## 🚀 Features

### Core Features
- **Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (User/Admin)
  - Password hashing with bcrypt
  - Protected routes

- **Product Management**
  - CRUD operations for products
  - Advanced search and filtering
  - Category and brand management
  - Product ratings and reviews
  - Inventory tracking

- **Order Management**
  - Complete order lifecycle
  - Multiple payment methods (Stripe, Razorpay, COD)
  - Order status tracking
  - Payment verification

- **Review System**
  - Product reviews with ratings
  - Verified purchase badges
  - Helpful review voting
  - Admin moderation

### 🤖 AI Features

1. **AI Product Recommendations**
   - Personalized recommendations based on user activity
   - Collaborative filtering
   - Category-based suggestions
   - OpenAI-powered intelligent recommendations

2. **AI Review Summarization**
   - Automatic review summary generation
   - Sentiment analysis
   - Pros and cons extraction
   - Key themes identification

3. **Shopping Assistant**
   - AI-powered chatbot for product queries
   - Smart search suggestions
   - Similar product recommendations

### Admin Dashboard
- Sales analytics
- User analytics
- Inventory reports
- Order management
- Review moderation
- User management

## 📁 Project Structure

```
backend/
├── config/           # Configuration files
│   ├── db.js        # MongoDB connection
│   ├── openai.js    # OpenAI configuration
│   └── payment.js   # Payment gateway config
│
├── controllers/     # Request handlers
│   ├── authController.js
│   ├── productController.js
│   ├── orderController.js
│   ├── reviewController.js
│   ├── aiController.js
│   └── adminController.js
│
├── models/          # Mongoose schemas
│   ├── User.js
│   ├── Product.js
│   ├── Order.js
│   ├── Review.js
│   └── Recommendation.js
│
├── routes/          # API routes
│   ├── authRoutes.js
│   ├── productRoutes.js
│   ├── orderRoutes.js
│   ├── reviewRoutes.js
│   ├── aiRoutes.js
│   └── adminRoutes.js
│
├── middleware/      # Custom middleware
│   ├── authMiddleware.js
│   ├── roleMiddleware.js
│   └── errorMiddleware.js
│
├── services/        # Business logic
│   ├── recommendationService.js
│   ├── reviewSummaryService.js
│   └── paymentService.js
│
├── utils/           # Utility functions
│   ├── generateToken.js
│   └── logger.js
│
├── app.js          # Express app setup
├── server.js       # Server entry point
├── .env.example    # Environment variables template
└── package.json    # Dependencies
```

## 🛠️ Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- OpenAI API Key (for AI features)
- Stripe/Razorpay account (for payments)

### Steps

1. **Clone the repository**
```bash
cd AI-RECOM-ECOM-APP/BACKEND
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` file with your credentials:
```env
NODE_ENV=development
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
OPENAI_API_KEY=your_openai_api_key
STRIPE_SECRET_KEY=your_stripe_secret_key
RAZORPAY_KEY_ID=your_razorpay_key_id
```

4. **Start the server**

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

## 📡 API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - User login
- `GET /profile` - Get user profile (Protected)
- `PUT /profile` - Update profile (Protected)
- `PUT /change-password` - Change password (Protected)
- `GET /wishlist` - Get wishlist (Protected)
- `POST /wishlist/:productId` - Add to wishlist (Protected)
- `DELETE /wishlist/:productId` - Remove from wishlist (Protected)

### Products (`/api/products`)
- `GET /` - Get all products (with filters)
- `GET /:id` - Get single product
- `GET /slug/:slug` - Get product by slug
- `GET /featured` - Get featured products
- `GET /:id/related` - Get related products
- `GET /categories` - Get all categories
- `GET /brands` - Get all brands
- `POST /` - Create product (Admin)
- `PUT /:id` - Update product (Admin)
- `DELETE /:id` - Delete product (Admin)

### Orders (`/api/orders`)
- `POST /` - Create order (Protected)
- `GET /my/orders` - Get user orders (Protected)
- `GET /:id` - Get order by ID (Protected)
- `POST /:id/payment` - Initiate payment (Protected)
- `POST /:id/verify-payment` - Verify payment (Protected)
- `PUT /:id/cancel` - Cancel order (Protected)
- `GET /` - Get all orders (Admin)
- `PUT /:id/status` - Update order status (Admin)

### Reviews (`/api/reviews`)
- `POST /` - Create review (Protected)
- `GET /product/:productId` - Get product reviews
- `GET /product/:productId/stats` - Get review statistics
- `GET /my/reviews` - Get user reviews (Protected)
- `PUT /:id` - Update review (Protected)
- `DELETE /:id` - Delete review (Protected)
- `POST /:id/helpful` - Mark review helpful (Protected)
- `POST /:id/response` - Add admin response (Admin)

### AI Features (`/api/ai`)
- `GET /recommendations` - Get AI recommendations (Protected)
- `GET /trending` - Get trending products
- `GET /reviews/summary/:productId` - Get AI review summary
- `GET /reviews/insights/:productId` - Get review insights
- `GET /reviews/sentiment/:productId` - Get sentiment analysis
- `POST /track-activity` - Track user activity (Protected)
- `POST /assistant` - Shopping assistant (Protected)
- `GET /search-suggestions` - Get search suggestions
- `GET /similar/:productId` - Get similar products

### Admin (`/api/admin`)
- `GET /dashboard/stats` - Dashboard statistics
- `GET /analytics/sales` - Sales analytics
- `GET /analytics/users` - User analytics
- `GET /users` - Get all users
- `PUT /users/:id/role` - Update user role
- `PUT /users/:id/status` - Toggle user status
- `GET /reports/inventory` - Inventory report
- `GET /reviews/pending` - Pending reviews
- `PUT /reviews/:id/approve` - Moderate review

## 🔐 Authentication

Include JWT token in request headers:
```
Authorization: Bearer <your_jwt_token>
```

## 💳 Payment Integration

### Stripe
```javascript
// Client-side: Create payment intent
POST /api/orders/:id/payment

// Client-side: Verify payment
POST /api/orders/:id/verify-payment
{
  "paymentIntentId": "pi_xxxxxxxxxxxxx"
}
```

### Razorpay
```javascript
// Client-side: Create order
POST /api/orders/:id/payment

// Client-side: Verify payment
POST /api/orders/:id/verify-payment
{
  "razorpay_order_id": "order_xxxxx",
  "razorpay_payment_id": "pay_xxxxx",
  "razorpay_signature": "signature_xxxxx"
}
```

## 🤖 AI Features Usage

### Get AI Recommendations
```javascript
GET /api/ai/recommendations?useAI=true&limit=10
Headers: { Authorization: Bearer <token> }
```

### Get Review Summary
```javascript
GET /api/ai/reviews/summary/:productId
```

### Shopping Assistant
```javascript
POST /api/ai/assistant
Headers: { Authorization: Bearer <token> }
Body: {
  "question": "What are the best laptops under $1000?",
  "context": { "category": "Electronics" }
}
```

## 📊 Response Format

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

## 🔧 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| NODE_ENV | Environment mode (development/production) | Yes |
| PORT | Server port | Yes |
| MONGO_URI | MongoDB connection string | Yes |
| JWT_SECRET | JWT secret key | Yes |
| JWT_EXPIRE | JWT expiration time | No |
| OPENAI_API_KEY | OpenAI API key | Yes (for AI features) |
| OPENAI_MODEL | OpenAI model name | No |
| STRIPE_SECRET_KEY | Stripe secret key | No |
| RAZORPAY_KEY_ID | Razorpay key ID | No |
| RAZORPAY_KEY_SECRET | Razorpay secret | No |

## 🧪 Testing

Test the API using tools like:
- Postman
- Insomnia
- Thunder Client (VS Code extension)
- curl

Import the API collection or use the documented endpoints above.

## 📝 Logging

The application uses Winston for structured logging:
- Error logs: `logs/error.log`
- Combined logs: `logs/combined.log`
- Exception logs: `logs/exceptions.log`
- Rejection logs: `logs/rejections.log`

## 🚨 Error Handling

The application includes centralized error handling:
- Validation errors
- Authentication errors
- Database errors
- Payment errors
- AI service errors

All errors are logged and returned with appropriate HTTP status codes.

## 🔒 Security Features

- Helmet.js for security headers
- Rate limiting
- CORS configuration
- JWT authentication
- Password hashing
- Input validation
- SQL injection prevention
- XSS protection

## 📈 Performance

- Database indexing for faster queries
- Pagination support
- Query optimization
- Caching ready (add Redis for production)

## 🚀 Deployment

### Recommended Platforms
- **Heroku**: Easy deployment with MongoDB Atlas
- **AWS EC2**: Full control
- **DigitalOcean**: Cost-effective
- **Vercel/Netlify**: Serverless options

### Deployment Checklist
- [ ] Set NODE_ENV to production
- [ ] Use strong JWT_SECRET
- [ ] Configure MongoDB Atlas
- [ ] Set up proper logging
- [ ] Enable CORS for your frontend domain
- [ ] Configure payment webhooks
- [ ] Set up monitoring (e.g., PM2, New Relic)

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Mongoose Guide](https://mongoosejs.com/docs/guide.html)
- [OpenAI API](https://platform.openai.com/docs)
- [Stripe API](https://stripe.com/docs/api)
- [Razorpay API](https://razorpay.com/docs/)

## 🤝 Contributing

This is a production-ready template. Feel free to customize based on your needs.

## 📄 License

MIT License - feel free to use this for your projects.

## 👨‍💻 Developer Notes

- All controllers use async/await with express-async-handler
- Services contain business logic separate from controllers
- Models include virtuals, statics, and instance methods
- Middleware is modular and reusable
- Code is well-commented for maintainability

## 🐛 Known Issues / TODO

- [ ] Add email notifications for orders
- [ ] Implement refresh tokens
- [ ] Add product image upload to cloud storage
- [ ] Implement real-time order tracking
- [ ] Add webhooks for payment gateways
- [ ] Implement caching with Redis
- [ ] Add rate limiting per user
- [ ] Implement full-text search with Elasticsearch

## 📞 Support

For issues or questions, please create an issue in the repository.

---

**Built with ❤️ using Node.js, Express, MongoDB, and OpenAI**
