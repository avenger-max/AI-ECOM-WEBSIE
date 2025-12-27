/**
 * FILE: components/product/ProductCard.jsx
 * Product Card Component
 * Displays individual product with image, details, and actions
 */

import { Link } from 'react-router-dom';
import { ShoppingCart, Star } from 'lucide-react';
import useCart from '../../hooks/useCart';
import toast from 'react-hot-toast';
import { useState } from 'react';

const ProductCard = ({ product }) => {
  const { addToCart, isInCart } = useCart();
  const [imageError, setImageError] = useState(false);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (product.stock > 0) {
      addToCart(product);
    } else {
      toast.error('Product out of stock');
    }
  };

  const handleImageError = () => {
    setImageError(true);
  };

  const getImageUrl = () => {
    if (imageError) {
      return 'https://via.placeholder.com/500x500/e5e7eb/6b7280?text=Product+Image';
    }
    return product.images?.[0]?.url || 'https://via.placeholder.com/500x500/e5e7eb/6b7280?text=No+Image';
  };

  return (
    <Link to={`/products/${product._id}`} className="card overflow-hidden group block">
      {/* Product Image */}
      <div className="relative h-64 bg-gradient-to-br from-purple-50 to-indigo-50 overflow-hidden">
        <img
          src={getImageUrl()}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          onError={handleImageError}
          loading="lazy"
        />
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
            <span className="text-white font-bold text-lg bg-red-500 px-4 py-2 rounded-lg">Out of Stock</span>
          </div>
        )}
        {product.stock > 0 && product.stock < 10 && (
          <div className="absolute top-3 right-3">
            <span className="badge-warning">Only {product.stock} left!</span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-5">
        {/* Category */}
        <p className="badge-primary text-xs mb-3">{product.category}</p>
        
        {/* Name */}
        <h3 className="font-semibold text-gray-900 mb-3 line-clamp-2 text-lg group-hover:text-purple-600 transition-colors">
          {product.name}
        </h3>
        
        {/* Rating */}
        <div className="flex items-center mb-4">
          <div className="flex items-center">
            <Star className="h-4 w-4 text-yellow-400 fill-current" />
            <span className="ml-1 text-sm font-medium text-gray-700">{product.rating?.toFixed(1) || '0.0'}</span>
          </div>
          <span className="text-xs text-gray-500 ml-2">({product.numReviews || 0} reviews)</span>
        </div>
        
        {/* Price */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-bold text-gradient">₹{product.price.toLocaleString('en-IN')}</span>
          </div>
          
          {/* Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className={`p-3 rounded-xl transition-all duration-300 shadow-md hover:shadow-lg ${
              product.stock === 0
                ? 'bg-gray-200 cursor-not-allowed text-gray-400'
                : isInCart(product._id)
                ? 'bg-gradient-to-br from-green-500 to-emerald-600 text-white'
                : 'bg-gradient-to-br from-purple-500 to-indigo-600 text-white hover:scale-110'
            }`}
          >
            <ShoppingCart className="h-5 w-5" />
          </button>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
