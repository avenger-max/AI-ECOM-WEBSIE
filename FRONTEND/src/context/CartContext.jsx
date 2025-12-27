/**
 * FILE: context/CartContext.jsx
 * Cart Context
 * Manages global cart state and operations
 */

import { createContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);

  // Load cart from local storage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      const parsedCart = JSON.parse(savedCart);
      setCartItems(parsedCart);
      calculateCartTotals(parsedCart);
    }
  }, []);

  // Save cart to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
    calculateCartTotals(cartItems);
  }, [cartItems]);

  /**
   * Calculate cart totals
   * @param {Array} items - Cart items
   */
  const calculateCartTotals = (items) => {
    const count = items.reduce((total, item) => total + item.quantity, 0);
    const total = items.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    setCartCount(count);
    setCartTotal(total);
  };

  /**
   * Add item to cart
   * @param {Object} product - Product to add
   * @param {number} quantity - Quantity to add
   */
  const addToCart = (product, quantity = 1) => {
    const existingItem = cartItems.find(item => item._id === product._id);
    
    if (existingItem) {
      // Update quantity if item exists
      const updatedCart = cartItems.map(item =>
        item._id === product._id
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
      setCartItems(updatedCart);
      toast.success(`Updated ${product.name} quantity in cart`);
    } else {
      // Add new item
      const newItem = {
        _id: product._id,
        name: product.name,
        price: product.price,
        image: product.images?.[0] || '/placeholder.jpg',
        quantity,
        stock: product.stock
      };
      setCartItems([...cartItems, newItem]);
      toast.success(`${product.name} added to cart`);
    }
  };

  /**
   * Remove item from cart
   * @param {string} productId - Product ID to remove
   */
  const removeFromCart = (productId) => {
    const updatedCart = cartItems.filter(item => item._id !== productId);
    setCartItems(updatedCart);
    toast.success('Item removed from cart');
  };

  /**
   * Update item quantity
   * @param {string} productId - Product ID
   * @param {number} quantity - New quantity
   */
  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const updatedCart = cartItems.map(item =>
      item._id === productId
        ? { ...item, quantity: Math.min(quantity, item.stock) }
        : item
    );
    setCartItems(updatedCart);
  };

  /**
   * Increase item quantity by 1
   * @param {string} productId - Product ID
   */
  const increaseQuantity = (productId) => {
    const item = cartItems.find(item => item._id === productId);
    if (item && item.quantity < item.stock) {
      updateQuantity(productId, item.quantity + 1);
    } else {
      toast.error('Maximum stock reached');
    }
  };

  /**
   * Decrease item quantity by 1
   * @param {string} productId - Product ID
   */
  const decreaseQuantity = (productId) => {
    const item = cartItems.find(item => item._id === productId);
    if (item) {
      updateQuantity(productId, item.quantity - 1);
    }
  };

  /**
   * Clear entire cart
   */
  const clearCart = () => {
    setCartItems([]);
    toast.success('Cart cleared');
  };

  /**
   * Check if product is in cart
   * @param {string} productId - Product ID
   * @returns {boolean} In cart status
   */
  const isInCart = (productId) => {
    return cartItems.some(item => item._id === productId);
  };

  /**
   * Get item quantity in cart
   * @param {string} productId - Product ID
   * @returns {number} Item quantity
   */
  const getItemQuantity = (productId) => {
    const item = cartItems.find(item => item._id === productId);
    return item ? item.quantity : 0;
  };

  const value = {
    cartItems,
    cartCount,
    cartTotal,
    addToCart,
    removeFromCart,
    updateQuantity,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    isInCart,
    getItemQuantity
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};
