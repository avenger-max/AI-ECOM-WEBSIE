## AI E-Commerce Frontend

A modern, production-ready React frontend built with Vite for an AI-powered e-commerce platform.

### Features

- 🎨 Modern UI with Tailwind CSS
- 🔐 JWT Authentication
- 🛒 Shopping Cart with Context API
- 🤖 AI-Powered Product Recommendations
- 📱 Fully Responsive Design
- 🔒 Protected Routes
- 👨‍💼 Admin Dashboard
- ⚡ Fast Development with Vite

### Tech Stack

- **Framework:** React 18
- **Build Tool:** Vite
- **Routing:** React Router v6
- **State Management:** Context API + Hooks
- **HTTP Client:** Axios
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **Notifications:** React Hot Toast

### Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env
   # Update VITE_API_URL if needed
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Build for Production**
   ```bash
   npm run build
   ```

### Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── common/      # Shared components (Navbar, Footer, Loader)
│   ├── product/     # Product-related components
│   ├── cart/        # Cart components
│   ├── auth/        # Authentication components
│   └── admin/       # Admin components
├── pages/           # Page components
├── services/        # API service modules
├── context/         # React Context providers
├── hooks/           # Custom React hooks
├── routes/          # Route configuration
└── App.jsx          # Root component
```

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Features Implemented

#### Public Features
- ✅ Home page with hero section
- ✅ Product listing with filters
- ✅ Product details with reviews
- ✅ AI-powered product recommendations
- ✅ User authentication (login/register)

#### User Features
- ✅ Shopping cart management
- ✅ Checkout process
- ✅ Order history
- ✅ Profile management
- ✅ AI recommendations

#### Admin Features
- ✅ Dashboard with analytics
- ✅ Product management
- ✅ Order management
- ✅ User management

### API Integration

The frontend connects to the backend API running on `http://localhost:5001` (configurable via `.env`).

All API requests are handled through service modules in `src/services/`.

### Authentication

- JWT tokens stored in localStorage
- Automatic token refresh on API requests
- Protected routes for authenticated users
- Admin-only routes for admin users

### Demo Credentials

**Admin:**
- Email: admin@ecommerce.com
- Password: admin123

**User:**
- Email: john@example.com
- Password: user123

### Development Notes

- The app uses React Context API for global state management
- All API calls use Axios with interceptors for auth tokens
- Toast notifications for user feedback
- Responsive design with mobile-first approach

### Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

### License

MIT

### Author

Built with ❤️ using React + Vite
