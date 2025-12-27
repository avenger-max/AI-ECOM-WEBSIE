/**
 * OpenAI API Configuration
 * Used for AI recommendations and review summarization
 */

const OpenAI = require('openai');
const logger = require('../utils/logger');

// Initialize OpenAI client
let openaiClient = null;

const initializeOpenAI = () => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      logger.warn('OpenAI API key not found. AI features will be disabled.');
      console.warn('⚠️  OpenAI API key not found. AI features will be disabled.');
      return null;
    }

    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    logger.info('✅ OpenAI client initialized successfully');
    return openaiClient;
  } catch (error) {
    logger.error(`OpenAI initialization failed: ${error.message}`);
    console.error(`❌ OpenAI initialization failed: ${error.message}`);
    return null;
  }
};

// Get OpenAI client instance
const getOpenAIClient = () => {
  if (!openaiClient) {
    openaiClient = initializeOpenAI();
  }
  return openaiClient;
};

// Helper function to make OpenAI API calls
const makeOpenAIRequest = async (messages, options = {}) => {
  try {
    const client = getOpenAIClient();
    
    if (!client) {
      throw new Error('OpenAI client not initialized. Please check your API key.');
    }

    const response = await client.chat.completions.create({
      model: options.model || process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: messages,
      temperature: options.temperature || 0.7,
      max_tokens: options.max_tokens || 500,
    });

    return response.choices[0].message.content;
  } catch (error) {
    logger.error(`OpenAI API request failed: ${error.message}`);
    throw new Error(`AI service unavailable: ${error.message}`);
  }
};

module.exports = {
  initializeOpenAI,
  getOpenAIClient,
  makeOpenAIRequest,
};
