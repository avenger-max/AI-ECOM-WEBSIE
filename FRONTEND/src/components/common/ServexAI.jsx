/**
 * FILE: components/common/ServexAI.jsx
 * ServexAI Chatbot - Enhanced Version
 * Multi-language AI assistant with smart context-aware responses
 */

import { useState, useRef, useEffect } from 'react';
import { 
  MessageCircle, X, Send, Globe, Sparkles, Bot, Minimize2,
  ShoppingBag, Package, TrendingUp, Gift, CheckCircle, RefreshCw
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../../hooks/useAuth';

const ServexAI = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [isTyping, setIsTyping] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(true);
  const messagesEndRef = useRef(null);

  // Supported languages
  const languages = [
    { code: 'en', name: 'English', flag: '🇬🇧', native: 'English' },
    { code: 'hi', name: 'Hindi', flag: '🇮🇳', native: 'हिंदी' },
    { code: 'te', name: 'Telugu', flag: '🇮🇳', native: 'తెలుగు' },
    { code: 'ta', name: 'Tamil', flag: '🇮🇳', native: 'தமிழ்' },
    { code: 'kn', name: 'Kannada', flag: '🇮🇳', native: 'ಕನ್ನಡ' },
    { code: 'ml', name: 'Malayalam', flag: '🇮🇳', native: 'മലയാളം' },
    { code: 'bn', name: 'Bengali', flag: '🇮🇳', native: 'বাংলা' },
    { code: 'mr', name: 'Marathi', flag: '🇮🇳', native: 'मराठी' },
    { code: 'gu', name: 'Gujarati', flag: '🇮🇳', native: 'ગુજરાતી' },
    { code: 'pa', name: 'Punjabi', flag: '🇮🇳', native: 'ਪੰਜਾਬੀ' },
  ];

  // Welcome message
  const getWelcomeMessage = () => {
    const userName = isAuthenticated && user ? ` ${user.name}` : '';
    return selectedLanguage === 'hi' 
      ? `नमस्ते${userName}! 👋 मैं ServexAI हूं, आपका स्मार्ट शॉपिंग सहायक। मैं आपकी मदद कर सकता हूं:\n\n• 🛍️ उत्पाद खोज\n• 📦 ऑर्डर ट्रैकिंग\n• 🚚 शिपिंग जानकारी\n• 💳 भुगतान\n• 🔄 रिटर्न\n\nमैं आज आपकी कैसे मदद कर सकता हूं?`
      : `Hello${userName}! 👋 I'm ServexAI, your intelligent shopping assistant. I can help you with:\n\n• 🛍️ Product searches\n• 📦 Order tracking\n• 🚚 Shipping info\n• 💳 Payments\n• 🔄 Returns\n\nWhat can I help you with today?`;
  };

  // Initialize
  useEffect(() => {
    setMessages([{
      type: 'bot',
      text: getWelcomeMessage(),
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    }]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Change language
  const handleLanguageChange = (langCode) => {
    setSelectedLanguage(langCode);
    setMessages([{
      type: 'bot',
      text: getWelcomeMessage(),
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    }]);
    toast.success(`Language: ${languages.find(l => l.code === langCode)?.name}`);
  };

  // Smart AI Response Generator
  const generateSmartResponse = (userMessage) => {
    const msg = userMessage.toLowerCase();

    // Greeting
    if (/\b(hi|hello|hey|namaste|నమస్కారం)\b/i.test(msg)) {
      return selectedLanguage === 'hi'
        ? `नमस्ते! 👋 आपको देखकर खुशी हुई। मैं आपकी शॉपिंग में कैसे मदद कर सकता हूं?\n\n💡 आप पूछ सकते हैं:\n• "मुझे स्मार्टफोन दिखाओ"\n• "मेरा ऑर्डर कहां है"\n• "डील क्या हैं"`
        : `Hello! 👋 Great to see you! How can I help with your shopping today?\n\n💡 You can ask:\n• "Show me smartphones"\n• "Where's my order?"\n• "What are the deals?"`;
    }

    // Product Search
    if (/\b(product|buy|purchase|show|find|search|phone|laptop|clothes|shoes|उत्पाद|खरीद|ఉత్పత్తి)\b/i.test(msg)) {
      const categories = [];
      if (/\b(phone|mobile|smartphone)\b/i.test(msg)) categories.push('📱 Smartphones');
      if (/\b(laptop|computer|macbook)\b/i.test(msg)) categories.push('💻 Laptops');
      if (/\b(clothes|shirt|dress|fashion)\b/i.test(msg)) categories.push('👔 Fashion');
      if (/\b(shoes|sneakers|footwear)\b/i.test(msg)) categories.push('👟 Footwear');
      
      const categoryText = categories.length > 0 
        ? `\n\nI found ${categories.join(', ')} that match your query!`
        : '';

      return selectedLanguage === 'hi'
        ? `🛍️ **उत्पाद खोज**${categoryText}\n\nहमारी श्रेणियां:\n📱 इलेक्ट्रॉनिक्स\n👔 फैशन\n🏠 होम\n⚽ स्पोर्ट्स\n\n💡 आप यह भी पूछ सकते हैं:\n"₹50,000 के अंदर smartphone"\n"बेस्ट लैपटॉप"`
        : `🛍️ **Product Search**${categoryText}\n\nOur Categories:\n📱 Electronics\n👔 Fashion\n🏠 Home & Living\n⚽ Sports\n\n💡 Try asking:\n"Smartphones under ₹50,000"\n"Best laptops"\n"Show trending products"`;
    }

    // Order Tracking
    if (/\b(track|order|delivery|status|where|when|ऑर्डर|ట్రాక్|டிராக்)\b/i.test(msg)) {
      if (isAuthenticated) {
        return selectedLanguage === 'hi'
          ? `📦 **ऑर्डर ट्रैकिंग**\n\n${user.name}, मैं आपके ऑर्डर खोज रहा हूं...\n\n✅ सभी ऑर्डर देखें: "My Orders"\n✅ रियल-टाइम ट्रैकिंग\n✅ SMS & Email अपडेट\n\n🔗 क्या मैं आपको "My Orders" पेज पर ले जाऊं?`
          : `📦 **Order Tracking**\n\nLooking up your orders, ${user.name}...\n\n✅ View all orders in "My Orders"\n✅ Real-time tracking\n✅ SMS & Email updates\n\n🔗 Shall I take you to "My Orders" page?`;
      }
      return selectedLanguage === 'hi'
        ? `📦 **ऑर्डर ट्रैकिंग**\n\n🔐 कृपया पहले लॉगिन करें।\n\nलॉगिन के बाद आप:\n• ऑर्डर हिस्ट्री देख सकते हैं\n• शिपमेंट ट्रैक कर सकते हैं\n• डिलीवरी अपडेट पा सकते हैं\n\n[अभी लॉगिन करें ➜]`
        : `📦 **Order Tracking**\n\n🔐 Please log in first.\n\nOnce logged in, you can:\n• View order history\n• Track shipments\n• Get delivery updates\n\n[Login Now ➜]`;
    }

    // Shipping
    if (/\b(ship|delivery|courier|how long|when will|शिपिंग|డెలివరీ|டெலிவரி)\b/i.test(msg)) {
      return selectedLanguage === 'hi'
        ? `🚚 **शिपिंग & डिलीवरी**\n\n📦 **मुफ्त शिपिंग** ₹8,300 से ऊपर!\n\n⏱️ **डिलीवरी समय:**\n• मानक: 3-5 दिन\n• एक्सप्रेस: 1-2 दिन (+₹200)\n• उसी दिन: चुनिंदा शहर (+₹400)\n\n🌍 पैन-इंडिया डिलीवरी\n📍 रियल-टाइम ट्रैकिंग\n📞 24/7 सपोर्ट`
        : `🚚 **Shipping & Delivery**\n\n📦 **FREE Shipping** on orders above ₹8,300!\n\n⏱️ **Delivery Timeline:**\n• Standard: 3-5 business days\n• Express: 1-2 business days (+₹200)\n• Same Day: Select cities (+₹400)\n\n🌍 Pan-India delivery\n📍 Real-time tracking\n📞 24/7 support`;
    }

    // Payment
    if (/\b(payment|pay|card|upi|cod|wallet|भुगतान|చెల్లింపు|கட்டணம்)\b/i.test(msg)) {
      return selectedLanguage === 'hi'
        ? `💳 **भुगतान विकल्प**\n\n💰 **ऑनलाइन:**\n• Cards (Visa/Mastercard/Amex)\n• UPI (GPay, PhonePe, Paytm)\n• Net Banking\n• Wallets\n\n💵 **Cash on Delivery**\n(₹50 extra)\n\n🔒 100% सुरक्षित\n🎁 Card/UPI ऑफर उपलब्ध\n💳 ₹5,000+ पर EMI`
        : `💳 **Payment Options**\n\n💰 **Online:**\n• Cards (Visa/Mastercard/Amex)\n• UPI (GPay, PhonePe, Paytm)\n• Net Banking\n• Wallets\n\n💵 **Cash on Delivery**\n(₹50 extra charge)\n\n🔒 100% Secure\n🎁 Card/UPI offers\n💳 EMI on ₹5,000+`;
    }

    // Returns
    if (/\b(return|refund|exchange|cancel|रिटर्न|రిటర్న్|திரும்ப)\b/i.test(msg)) {
      return selectedLanguage === 'hi'
        ? `🔄 **रिटर्न & रिफंड**\n\n✨ **आसान 7-दिन रिटर्न**\n\n✅ शर्तें:\n• अप्रयुक्त उत्पाद\n• मूल पैकेजिंग\n• टैग बरकरार\n• इनवॉइस आवश्यक\n\n⏱️ **रिफंड:**\n• अनुरोध: 1-2 दिन\n• पिकअप: 2-3 दिन\n• रिफंड: 5-7 दिन\n\n📞 हेल्प: support@ecommerce.com`
        : `🔄 **Returns & Refunds**\n\n✨ **Easy 7-Day Returns**\n\n✅ Conditions:\n• Product unused\n• Original packaging\n• Tags intact\n• Invoice required\n\n⏱️ **Refund Timeline:**\n• Request: 1-2 days\n• Pickup: 2-3 days\n• Refund: 5-7 business days\n\n📞 Help: support@ecommerce.com`;
    }

    // Deals & Offers
    if (/\b(deal|offer|discount|sale|coupon|promo|ऑफर|డీల్|சலுகை)\b/i.test(msg)) {
      return selectedLanguage === 'hi'
        ? `🎉 **डील & ऑफर**\n\n🔥 **एक्टिव प्रमोशन:**\n💥 MEGA SALE - 70% तक\n📱 Electronics: Extra 10%\n👔 Fashion: Buy 2 Get 1\n🏠 Home: Flat 15% OFF\n\n🎁 **कूपन कोड:**\n• FIRST500 - ₹500 OFF\n• UPI50 - ₹50 OFF\n• SAVE100 - ₹100 OFF\n\n⏰ सीमित समय!`
        : `🎉 **Deals & Offers**\n\n🔥 **Active Promotions:**\n💥 MEGA SALE - Up to 70% OFF\n📱 Electronics: Extra 10%\n👔 Fashion: Buy 2 Get 1 FREE\n🏠 Home: Flat 15% OFF\n\n🎁 **Coupon Codes:**\n• FIRST500 - ₹500 OFF\n• UPI50 - ₹50 OFF\n• SAVE100 - ₹100 OFF\n\n⏰ Limited time!`;
    }

    // Price/Cost
    if (/\b(price|cost|how much|expensive|cheap|कीमत|ధర|விலை)\b/i.test(msg)) {
      return selectedLanguage === 'hi'
        ? `💰 **मूल्य जानकारी**\n\n✨ **श्रेणी के अनुसार:**\n📱 Electronics: ₹5K - ₹1.5L\n👔 Fashion: ₹500 - ₹25K\n🏠 Home: ₹1K - ₹75K\n⚽ Sports: ₹300 - ₹15K\n\n🏷️ 70% तक छूट\n💳 EMI उपलब्ध\n🎁 कॉम्बो ऑफर\n\n💡 अपना बजट बताएं!`
        : `💰 **Pricing Info**\n\n✨ **By Category:**\n📱 Electronics: ₹5K - ₹1.5L\n👔 Fashion: ₹500 - ₹25K\n🏠 Home: ₹1K - ₹75K\n⚽ Sports: ₹300 - ₹15K\n\n🏷️ Up to 70% OFF\n💳 EMI available\n🎁 Combo offers\n\n💡 Tell me your budget!`;
    }

    // Recommendations
    if (/\b(recommend|suggest|best|top|popular|trending|सिफारिश|సిఫార్సు)\b/i.test(msg)) {
      return selectedLanguage === 'hi'
        ? `⭐ **शीर्ष सिफारिशें**\n\n🔥 **ट्रेंडिंग:**\n1. iPhone 15 Pro - ₹82,917\n2. MacBook Air M3 - ₹1,07,817\n3. Sony WH-1000XM5 - ₹33,117\n4. Canon EOS R6 - ₹2,07,917\n5. Nike Air Max - ₹12,450\n\n${isAuthenticated ? '🎯 आपके लिए व्यक्तिगत!' : '💡 लॉगिन करें!'}`
        : `⭐ **Top Recommendations**\n\n🔥 **Trending Now:**\n1. iPhone 15 Pro - ₹82,917\n2. MacBook Air M3 - ₹1,07,817\n3. Sony WH-1000XM5 - ₹33,117\n4. Canon EOS R6 - ₹2,07,917\n5. Nike Air Max - ₹12,450\n\n${isAuthenticated ? '🎯 Personalized for you!' : '💡 Login for more!'}`;
    }

    // Thanks
    if (/\b(thank|thanks|धन्यवाद|ధన్యవాదాలు)\b/i.test(msg)) {
      return selectedLanguage === 'hi'
        ? `आपका स्वागत है! 🙏✨\n\nआपकी सहायता करना मेरी खुशी है!\n\nऔर कुछ? 😊`
        : `You're welcome! 🙏✨\n\nHappy to help!\n\nAnything else? 😊`;
    }

    // Contact
    if (/\b(contact|support|help|call|email|संपर्क|కాంటాక్ట్)\b/i.test(msg)) {
      return selectedLanguage === 'hi'
        ? `📞 **संपर्क & सहायता**\n\n🤝 24/7 उपलब्ध!\n\n📧 support@ecommerce.com\n📱 1800-123-4567\n💬 Live Chat (अभी!)\n\n🕐 Mon-Sat: 9 AM - 9 PM\n📍 Mumbai, India`
        : `📞 **Contact & Support**\n\n🤝 Available 24/7!\n\n📧 support@ecommerce.com\n📱 1800-123-4567\n💬 Live Chat (Now!)\n\n🕐 Mon-Sat: 9 AM - 9 PM\n📍 Mumbai, India`;
    }

    // Default
    return selectedLanguage === 'hi'
      ? `मैं समझ रहा हूं! मैं इनमें मदद कर सकता हूं:\n\n🛍️ **खरीदारी**\n• उत्पाद खोज\n• सिफारिशें\n• मूल्य तुलना\n\n📦 **ऑर्डर**\n• ट्रैक करें\n• डिलीवरी स्टेटस\n\n💰 **भुगतान & रिटर्न**\n• भुगतान विधि\n• रिटर्न पॉलिसी\n\n🎁 **डील**\n• वर्तमान ऑफर\n• कूपन कोड\n\nऔर क्या जानना चाहेंगे?`
      : `I understand! I can help with:\n\n🛍️ **Shopping**\n• Product search\n• Recommendations\n• Price comparisons\n\n📦 **Orders**\n• Track orders\n• Delivery status\n\n💰 **Payments & Returns**\n• Payment methods\n• Return policy\n\n🎁 **Deals**\n• Current offers\n• Coupon codes\n\nWhat would you like to know?`;
  };

  // Quick actions
  const quickActions = [
    { icon: ShoppingBag, label: 'Products', action: () => navigate('/products') },
    { icon: Package, label: isAuthenticated ? 'Orders' : 'Login', action: () => navigate(isAuthenticated ? '/orders' : '/login') },
    { icon: TrendingUp, label: 'Trending', action: () => setInputMessage('Show trending products') },
    { icon: Gift, label: 'Deals', action: () => setInputMessage('What are the deals?') },
  ];

  // Send message
  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMsg = {
      type: 'user',
      text: inputMessage,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    const currentInput = inputMessage;
    setInputMessage('');
    setIsTyping(true);
    setShowQuickActions(false);

    setTimeout(() => {
      const botMsg = {
        type: 'bot',
        text: generateSmartResponse(currentInput),
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 1200);
  };

  // Clear chat
  const handleClearChat = () => {
    setMessages([{
      type: 'bot',
      text: getWelcomeMessage(),
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    }]);
    setShowQuickActions(true);
    toast.success('Chat cleared!');
  };

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 bg-gradient-to-r from-purple-600 via-primary-600 to-pink-600 text-white p-5 rounded-full shadow-2xl hover:shadow-3xl transform hover:scale-110 transition-all duration-300 z-50 group animate-pulse"
        >
          <MessageCircle className="h-7 w-7" />
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center font-bold">
            AI
          </span>
        </button>
      )}

      {isOpen && !isMinimized && (
        <div className="fixed bottom-6 right-6 w-[420px] h-[650px] bg-white rounded-3xl shadow-2xl flex flex-col z-50 border-2 border-purple-200">
          <div className="bg-gradient-to-r from-purple-600 via-primary-600 to-pink-600 text-white p-5 rounded-t-3xl flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-white p-2 rounded-full">
                <Bot className="h-7 w-7 text-purple-600" />
              </div>
              <div>
                <h3 className="font-bold text-lg flex items-center gap-2">
                  ServexAI <Sparkles className="h-4 w-4" />
                </h3>
                <p className="text-xs opacity-90">Online • Smart Assistant</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="relative group">
                <button className="hover:bg-white/20 p-2 rounded-lg">
                  <Globe className="h-5 w-5" />
                </button>
                <div className="absolute right-0 top-12 bg-white text-gray-800 rounded-xl shadow-2xl p-3 hidden group-hover:block w-56 max-h-80 overflow-y-auto">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => handleLanguageChange(lang.code)}
                      className={`block w-full text-left px-3 py-2 rounded-lg hover:bg-purple-50 text-sm flex items-center justify-between ${
                        selectedLanguage === lang.code ? 'bg-purple-100 font-semibold' : ''
                      }`}
                    >
                      <span>{lang.flag} {lang.native}</span>
                      {selectedLanguage === lang.code && <CheckCircle className="h-4 w-4" />}
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={handleClearChat} className="hover:bg-white/20 p-2 rounded-lg">
                <RefreshCw className="h-4 w-4" />
              </button>
              <button onClick={() => setIsMinimized(true)} className="hover:bg-white/20 p-2 rounded-lg">
                <Minimize2 className="h-4 w-4" />
              </button>
              <button onClick={() => setIsOpen(false)} className="hover:bg-white/20 p-2 rounded-lg">
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {showQuickActions && (
            <div className="px-4 py-3 bg-gradient-to-r from-purple-50 to-pink-50">
              <div className="grid grid-cols-4 gap-2">
                {quickActions.map((action, idx) => (
                  <button
                    key={idx}
                    onClick={action.action}
                    className="flex flex-col items-center gap-1 p-2 rounded-xl bg-white hover:bg-purple-100 transition shadow-sm"
                  >
                    <action.icon className="h-5 w-5 text-purple-600" />
                    <span className="text-[10px] font-medium">{action.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50 to-white">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  msg.type === 'user'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                    : 'bg-white text-gray-800 shadow-md border'
                }`}>
                  <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                  <p className={`text-xs mt-2 ${msg.type === 'user' ? 'text-purple-100' : 'text-gray-400'}`}>
                    {msg.time}
                  </p>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white rounded-2xl px-5 py-4 shadow-md">
                  <div className="flex space-x-2">
                    <div className="w-2.5 h-2.5 bg-purple-400 rounded-full animate-bounce"></div>
                    <div className="w-2.5 h-2.5 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                    <div className="w-2.5 h-2.5 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t-2 bg-white rounded-b-3xl">
            <div className="flex items-end space-x-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Type your message..."
                className="flex-1 border-2 border-gray-200 rounded-2xl px-5 py-3 focus:outline-none focus:border-purple-500"
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim()}
                className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-3.5 rounded-2xl hover:shadow-lg transition disabled:opacity-50"
              >
                <Send className="h-5 w-5" />
              </button>
            </div>
            <p className="text-[10px] text-gray-400 mt-2 text-center">
              ServexAI • Intelligent Shopping Assistant
            </p>
          </div>
        </div>
      )}

      {isOpen && isMinimized && (
        <div className="fixed bottom-6 right-6 bg-gradient-to-r from-purple-600 to-pink-600 text-white p-4 rounded-2xl shadow-xl z-50 flex items-center gap-3 cursor-pointer" onClick={() => setIsMinimized(false)}>
          <Bot className="h-6 w-6" />
          <div>
            <p className="font-semibold text-sm">ServexAI</p>
            <p className="text-xs opacity-90">{messages.length} messages</p>
          </div>
          <X className="h-4 w-4 ml-4" onClick={(e) => { e.stopPropagation(); setIsOpen(false); }} />
        </div>
      )}
    </>
  );
};

export default ServexAI;
