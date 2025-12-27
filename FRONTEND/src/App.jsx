/**
 * FILE: App.jsx
 * Root application component
 * Manages routing and layout structure
 */

import { Routes, Route } from 'react-router-dom'
import Navbar from './components/common/Navbar'
import Footer from './components/common/Footer'
import ServexAI from './components/common/ServexAI'
import AppRoutes from './routes/AppRoutes'

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      
      <main className="flex-grow">
        <AppRoutes />
      </main>
      
      <Footer />
      
      {/* ServexAI Chatbot - Always visible */}
      <ServexAI />
    </div>
  )
}

export default App
