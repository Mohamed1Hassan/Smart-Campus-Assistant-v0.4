import { Router } from 'express';
import { PrismaClient } from '../generated/prisma/index.js';
import { ChatbotService } from '../services/chatbot.service.js';

const router = Router();
const prisma = new PrismaClient();
const chatbotService = new ChatbotService(prisma);

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Chatbot routes are working',
    timestamp: new Date().toISOString()
  });
});

// Send message to chatbot
router.post('/message', async (req, res) => {
  try {
    const { message, lang, userId } = req.body || {};

    if (!message) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing message' 
      });
    }

    // Use the enhanced chatbot service if userId is provided
    if (userId) {
      const chatRequest = {
        message: message.trim(),
        language: lang || 'en',
        context: {}
      };

      const response = await chatbotService.processMessage(chatRequest, userId);
      
      res.json({
        success: true,
        reply: response.message.content,
        suggestions: response.suggestions,
        session: response.session
      });
    } else {
      // For anonymous users, use fallback response
      const fallbackResponse = lang === 'ar' 
        ? 'مرحبا! أنا مساعدك الذكي للحرم الجامعي. يمكنني مساعدتك في:\n\n📚 معلومات المواد والجداول\n📊 تتبع الحضور والدرجات\n📝 الواجبات والامتحانات\n🏫 خدمات الجامعة\n\nكيف يمكنني مساعدتك اليوم؟'
        : 'Hello! I\'m your Smart Campus AI assistant. I can help you with:\n\n📚 Course information and schedules\n📊 Attendance and grade tracking\n📝 Assignments and exams\n🏫 University services\n\nHow can I assist you today?';
      
      res.json({ 
        success: true,
        reply: fallbackResponse,
        suggestions: [
          "What are my classes today?",
          "Show my attendance status", 
          "Course information",
          "Help with assignments"
        ]
      });
    }
  } catch (error) {
    console.error('❌ Chatbot error:', error);
    
    const fallbackResponse = req.body?.lang === 'ar' 
      ? 'عذراً، حدث خطأ في النظام. حاول مرة أخرى بعد قليل.'
      : 'Sorry, there was an error. Please try again in a moment.';
      
    res.json({ 
      success: true,
      reply: fallbackResponse,
      suggestions: [
        "What are my classes today?",
        "Show my attendance status", 
        "Course information",
        "Help with assignments"
      ]
    });
  }
});

// Get chat sessions
router.get('/sessions', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Get chat sessions endpoint - coming soon',
    data: { sessions: [] }
  });
});

// Get chat history
router.get('/history/:sessionId', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Get chat history endpoint - coming soon',
    data: { sessionId: req.params.sessionId, history: [] }
  });
});

// Get quick suggestions
router.get('/suggestions', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Get suggestions endpoint - coming soon',
    data: { suggestions: [] }
  });
});

// Get FAQ items
router.get('/faq', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Get FAQ endpoint - coming soon',
    data: { faqItems: [] }
  });
});

// Track feedback
router.post('/feedback', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Track feedback endpoint - coming soon'
  });
});

// Get chatbot statistics (admin)
router.get('/stats', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Get chatbot stats endpoint - coming soon',
    data: { stats: {} }
  });
});

// Get chatbot metrics (admin)
router.get('/metrics', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Get chatbot metrics endpoint - coming soon',
    data: { metrics: {} }
  });
});

export default router;

