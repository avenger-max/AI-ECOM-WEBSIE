/**
 * FILE: hooks/useCart.js
 * Custom hook for accessing CartContext
 * Simplifies cart state access throughout the app
 */

import { useContext } from 'react';
import { CartContext } from '../context/CartContext';

const useCart = () => {
  const context = useContext(CartContext);
  
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  
  return context;
};

export default useCart;
