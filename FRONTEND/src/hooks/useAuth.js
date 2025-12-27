/**
 * FILE: hooks/useAuth.js
 * Custom hook for accessing AuthContext
 * Simplifies authentication state access throughout the app
 */

import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  
  return context;
};

export default useAuth;
