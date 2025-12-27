import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Sparkles, TrendingUp, Shield } from 'lucide-react';
import productService from '../services/productService';
import aiService from '../services/aiService';
import useAuth from '../hooks/useAuth';
import Loader from '../components/common/Loader';
import ProductCard from '../components/product/ProductCard';
import toast from 'react-hot-toast';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    fetchHomeData();
  }, [isAuthenticated]);

  const fetchHomeData = async () => {
    try {
      setLoading(true);
      
      const featuredData = await productService.getFeaturedProducts();
      setFeaturedProducts(featuredData.products || []);

      if (isAuthenticated) {
        try {
          const recsData = await aiService.getRecommendations();
          setRecommendations(recsData.recommendations || []);
        } catch (error) {
          console.log('Recommendations not available');
        }
      }
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 bg-gradient-to-br from-purple-50 via-white to-indigo-50">
        <div className="container-custom relative z-10">
          <div className="max-w-4xl animate-fadeIn">
            <div className="flex items-center mb-6 animate-slideInLeft">
              <div className="p-3 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 shadow-colorful">
                <Sparkles className="h-8 w-8 text-white" />
              </div>
              <span className="ml-4 text-lg font-semibold text-purple-600 font-['Poppins']">
                AI-POWERED SHOPPING EXPERIENCE
              </span>
            </div>
            <h1 className="text-6xl font-bold mb-8 animate-slideInLeft font-['Poppins']">
              <span className="text-gradient">Discover Products</span>
              <br />
              <span className="text-gray-800">Made For You</span>
            </h1>
            <p className="text-xl mb-12 text-gray-600 animate-slideInLeft leading-relaxed">
              Experience intelligent shopping with personalized recommendations 
              powered by advanced AI technology.
            </p>
            <div className="flex flex-wrap gap-6 animate-slideInLeft">
              <Link to="/products" className="btn-primary text-lg px-10 py-4">
                <span className="flex items-center">
                  Shop Now
                  <ShoppingBag className="ml-2 h-5 w-5" />
                </span>
              </Link>
              <Link to="/products" className="btn-secondary text-lg px-10 py-4">
                <span className="flex items-center">
                  Explore Collection
                  <TrendingUp className="ml-2 h-5 w-5" />
                </span>
              </Link>
            </div>
          </div>
        </div>
        
        {/* Decorative Elements */}
        <div className="absolute top-20 right-20 w-64 h-64 bg-purple-200/30 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-indigo-200/30 rounded-full blur-3xl animate-float" style={{animationDelay: '1s'}}></div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="card-gradient p-8 text-center group animate-scaleIn">
              <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-colorful group-hover:scale-110 transition-transform">
                <Sparkles className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-gray-800 font-['Poppins']">AI Recommendations</h3>
              <p className="text-gray-600">
                Get personalized product suggestions based on your preferences and shopping history
              </p>
            </div>
            
            <div className="card-gradient p-8 text-center group animate-scaleIn" style={{animationDelay: '0.1s'}}>
              <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-colorful group-hover:scale-110 transition-transform">
                <Shield className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-gray-800 font-['Poppins']">Secure Shopping</h3>
              <p className="text-gray-600">
                Shop with confidence using our secure payment system and data protection
              </p>
            </div>
            
            <div className="card-gradient p-8 text-center group animate-scaleIn" style={{animationDelay: '0.2s'}}>
              <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center shadow-colorful group-hover:scale-110 transition-transform">
                <TrendingUp className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-gray-800 font-['Poppins']">Trending Products</h3>
              <p className="text-gray-600">
                Discover what's popular and highly rated by our community
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* AI Recommendations Section */}
      {isAuthenticated && recommendations.length > 0 && (
        <section className="py-20 bg-gradient-to-br from-purple-50 to-indigo-50">
          <div className="container-custom">
            <div className="flex items-center justify-between mb-12 animate-fadeIn">
              <div>
                <div className="flex items-center mb-4">
                  <div className="p-2 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 shadow-lg mr-3">
                    <Sparkles className="h-6 w-6 text-white" />
                  </div>
                  <h2 className="text-4xl font-bold text-gray-800 font-['Poppins']">
                    Recommended For You
                  </h2>
                </div>
                <p className="text-gray-600 text-lg">
                  AI-powered personalized suggestions based on your preferences
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {recommendations.slice(0, 4).map((product, index) => (
                <div 
                  key={product._id}
                  className="animate-scaleIn"
                  style={{animationDelay: `${index * 0.1}s`}}
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products Section */}
      <section className="py-20 bg-white">
        <div className="container-custom">
          <div className="flex items-center justify-between mb-12 animate-fadeIn">
            <div>
              <h2 className="text-4xl font-bold mb-4 text-gradient font-['Poppins']">
                Featured Products
              </h2>
              <p className="text-gray-600 text-lg">
                Discover our top-rated products</p>
            </div>
            <Link to="/products" className="btn-outline">
              <span className="flex items-center">
                View All
                <ShoppingBag className="ml-2 h-5 w-5" />
              </span>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.slice(0, 8).map((product, index) => (
              <div 
                key={product._id}
                className="animate-scaleIn"
                style={{animationDelay: `${index * 0.05}s`}}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-purple-600 via-indigo-600 to-purple-700 relative overflow-hidden">
        <div className="absolute top-10 right-10 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-float" style={{animationDelay: '1.5s'}}></div>
        <div className="container-custom text-center relative z-10 animate-fadeIn">
          <h2 className="text-5xl font-bold mb-6 text-white font-['Poppins']">
            Ready to Start Shopping?
          </h2>
          <p className="text-2xl mb-12 text-purple-100">
            Join thousands of happy customers and experience smart shopping today
          </p>
          <Link to="/products" className="btn-secondary text-lg px-12 py-5 inline-flex items-center bg-white text-purple-600 hover:bg-gray-50">
            <span>Explore Collection</span>
            <ShoppingBag className="ml-3 h-6 w-6" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
