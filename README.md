# 🛍️ AI-Powered E-Commerce Recommendation Platform

A modern, full-stack e-commerce application with AI-powered product recommendations, built with React, Node.js, and MongoDB.

## ✨ Features

- 🎨 **Modern UI Design** - Clean, professional design with purple-indigo gradient theme
- 🤖 **AI Chatbot (ServexAI)** - Intelligent shopping assistant supporting 10 Indian languages
- 🛒 **Smart Product Recommendations** - Personalized product suggestions
- 🔐 **Secure Authentication** - JWT-based user authentication
- 👤 **User Profiles** - Manage account and view order history
- 📦 **Shopping Cart** - Add, update, and checkout products
- 🔍 **Product Search** - Real-time product search functionality
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile
- 👨‍💼 **Admin Dashboard** - Manage products, orders, and users

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **Axios** - HTTP client
- **React Hot Toast** - Notifications
- **Lucide React** - Icons

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Multer** - File uploads

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/AI-RECOM-ECOM-APP.git
cd AI-RECOM-ECOM-APP
```

2. **Setup Backend**
```bash
cd BACKEND
npm install
```

Create `.env` file in BACKEND directory:
```env
PORT=5001
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
```

Seed the database:
```bash
node seeder.js
```

Start backend server:
```bash
npm run dev
```

3. **Setup Frontend**
```bash
cd FRONTEND
npm install
npm run dev
```

## 📱 Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5001

## 👤 Test Accounts

### Admin Account
- **Email**: admin@ecommerce.com
- **Password**: admin123

### User Account
- **Email**: john@example.com
- **Password**: user123

## 📁 Project Structure

```
AI-RECOM-ECOM-APP/
├── BACKEND/
│   ├── config/          # Configuration files
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Custom middleware
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── uploads/         # File uploads
│   ├── utils/           # Utility functions
│   └── server.js        # Entry point
│
└── FRONTEND/
    ├── public/          # Static files
    └── src/
        ├── assets/      # Images, icons, logos
        ├── components/  # React components
        ├── context/     # Context providers
        ├── hooks/       # Custom hooks
        ├── pages/       # Page components
        ├── routes/      # Route configuration
        ├── services/    # API services
        ├── styles/      # CSS files
        └── main.jsx     # Entry point
```

## 🎨 Design System

- **Primary Colors**: Purple-Indigo gradient (#667eea to #764ba2)
- **Background**: Light gradients (#f5f7fa to #c3cfe2)
- **Cards**: White with elegant shadows
- **Typography**: Poppins (headings), Inter (body)
- **Theme**: Clean, modern, professional

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `GET /api/products?search=query` - Search products

### Cart
- `GET /api/cart` - Get user cart
- `POST /api/cart` - Add to cart
- `PUT /api/cart/:id` - Update cart item
- `DELETE /api/cart/:id` - Remove from cart

### Orders
- `GET /api/orders` - Get user orders
- `POST /api/orders` - Create order
- `GET /api/orders/:id` - Get order details

## 🌟 Key Features Details

### ServexAI Chatbot
- Multi-language support (10 Indian languages)
- Natural language product search
- Order tracking assistance
- Shopping recommendations

### Product Recommendations
- AI-powered personalized suggestions
- Based on browsing history
- Category-based recommendations
- Trending products

### Admin Features
- Product management (CRUD)
- Order management
- User management
- Sales analytics

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

Your Name - [Your GitHub Profile](https://github.com/yourusername)

## 🙏 Acknowledgments

- Icons by [Lucide](https://lucide.dev/)
- Design inspiration from modern e-commerce platforms
- AI capabilities powered by custom algorithms

---

Made with ❤️ using React, Node.js, and MongoDB
