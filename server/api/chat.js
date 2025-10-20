// 🟢 تحميل متغيرات البيئة من .env
import 'dotenv/config';
import express from 'express';
import OpenAI from 'openai';
import { PrismaClient } from '../../src/generated/prisma/index.js';
import { ChatbotService } from '../../src/services/chatbot.service.js';

const router = express.Router();

// ✅ إعداد عميل OpenAI لاستخدام OpenRouter
// For demo purposes, we'll use a placeholder key that will trigger fallback responses
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "demo-key-placeholder",
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    'HTTP-Referer': process.env.OPENROUTER_SITE_URL || 'http://localhost:5173',
    'X-Title': process.env.OPENROUTER_SITE_NAME || 'Smart Campus Assistant'
  }
});

// Initialize Prisma and ChatbotService
const prisma = new PrismaClient();
const chatbotService = new ChatbotService(prisma);

// Enhanced chatbot endpoint with proper AI integration
router.post('/chat', async (req, res) => {
  const { message, lang, userId } = req.body || {};

  // ✅ تحقق من وجود المفتاح
  const hasValidApiKey = (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your-openai-api-key-here') || 
                        (openai.apiKey && openai.apiKey !== 'your-openai-api-key-here');
  if (!hasValidApiKey) {
    console.warn("⚠️ OPENAI_API_KEY not configured - using intelligent fallback responses");
  }

  if (!message) return res.status(400).json({ error: 'Missing message' });

  // Enhanced AI-like response generator with more dynamic and contextual responses
  const generateIntelligentResponse = (message, lang) => {
    const lowerMessage = message.toLowerCase();
    const timestamp = Date.now();
    
    // Add some randomness and personality to responses based on time and message
    const greetings = lang === 'ar' 
      ? [
          'مرحبا! أنا مساعدك الذكي للحرم الجامعي. كيف يمكنني مساعدتك اليوم؟',
          'أهلاً وسهلاً! أنا هنا لمساعدتك في جميع احتياجاتك الأكاديمية.',
          'مرحباً بك! أنا مساعدك الشخصي للجامعة. ما الذي تود معرفته؟',
          'السلام عليكم! أنا مساعدك الأكاديمي الذكي. كيف يمكنني خدمتك؟',
          'أهلاً بك في النظام الذكي! أنا جاهز لمساعدتك في أي وقت.'
        ]
      : [
          'Hello! I\'m your Smart Campus AI assistant. How can I help you today?',
          'Hi there! I\'m here to assist you with all your academic needs.',
          'Welcome! I\'m your personal university assistant. What would you like to know?',
          'Greetings! I\'m your intelligent academic companion. How may I assist you?',
          'Good to see you! I\'m ready to help with your university needs.'
        ];
    
    const courseResponses = lang === 'ar'
      ? [
          'أرى أنك مهتم بالمواد الدراسية! يمكنني مساعدتك في:\n\n📚 عرض جميع المواد المسجلة\n👨‍🏫 معلومات الأساتذة\n📅 الجداول الزمنية\n📊 تتبع التقدم الأكاديمي\n\nهل تريد معرفة تفاصيل مادة معينة؟',
          'بالطبع! معلومات المواد متاحة في النظام. يمكنك:\n\n• رؤية قائمة المواد الكاملة\n• معرفة مواعيد كل مادة\n• التواصل مع الأساتذة\n• تتبع الواجبات والامتحانات\n\nما هي المادة التي تهمك أكثر؟'
        ]
      : [
          'I can see you\'re interested in your courses! I can help you with:\n\n📚 View all enrolled courses\n👨‍🏫 Professor information\n📅 Class schedules\n📊 Academic progress tracking\n\nWould you like details about a specific course?',
          'Absolutely! Course information is available in the system. You can:\n\n• See your complete course list\n• Check class times for each course\n• Contact professors\n• Track assignments and exams\n\nWhich course interests you most?'
        ];
    
    const scheduleResponses = lang === 'ar'
      ? [
          'جدولك الدراسي مهم جداً! يمكنني مساعدتك في:\n\n📅 عرض الجدول اليومي\n📆 الجدول الأسبوعي\n📊 إحصائيات الحضور\n⏰ تذكيرات المواعيد\n\nهل تريد رؤية جدول اليوم أم الأسبوع؟',
          'دعني أساعدك في تنظيم وقتك! النظام يوفر:\n\n• جدول مفصل لكل يوم\n• مواعيد المحاضرات\n• مواقع القاعات\n• تذكيرات قبل المحاضرات\n\nما هو اليوم الذي تريد معرفة جدوله؟'
        ]
      : [
          'Your schedule is very important! I can help you with:\n\n📅 Daily schedule view\n📆 Weekly schedule\n📊 Attendance statistics\n⏰ Class reminders\n\nWould you like to see today\'s or this week\'s schedule?',
          'Let me help you organize your time! The system provides:\n\n• Detailed daily schedules\n• Class times\n• Room locations\n• Pre-class reminders\n\nWhich day\'s schedule would you like to see?'
        ];
    
    const attendanceResponses = lang === 'ar'
      ? [
          'الحضور أساسي للنجاح الأكاديمي! يمكنني مساعدتك في:\n\n✅ تتبع سجل الحضور\n📊 إحصائيات الحضور\n⚠️ تحذيرات الغياب\n📈 تحليل الأداء\n\nهل تريد معرفة نسبة حضورك الحالية؟',
          'ممتاز! تتبع الحضور يساعدك على البقاء على المسار الصحيح:\n\n• سجل حضور مفصل\n• إشعارات الغياب\n• نصائح لتحسين الحضور\n• تقارير دورية\n\nما هي المادة التي تريد معرفة حضورك فيها؟'
        ]
      : [
          'Attendance is key to academic success! I can help you with:\n\n✅ Track attendance records\n📊 Attendance statistics\n⚠️ Absence warnings\n📈 Performance analysis\n\nWould you like to know your current attendance rate?',
          'Great! Tracking attendance helps you stay on the right path:\n\n• Detailed attendance records\n• Absence notifications\n• Tips to improve attendance\n• Regular reports\n\nWhich course would you like to check attendance for?'
        ];
    
    const assignmentResponses = lang === 'ar'
      ? [
          'الواجبات جزء مهم من التعلم! يمكنني مساعدتك في:\n\n📝 قائمة الواجبات المطلوبة\n📅 مواعيد التسليم\n📊 الدرجات المستلمة\n💡 نصائح للدراسة\n\nهل لديك واجب قريب التسليم؟',
          'دعني أساعدك في إدارة واجباتك:\n\n• واجبات معلقة\n• مواعيد نهائية\n• متطلبات كل واجب\n• موارد مساعدة\n\nما هو نوع المساعدة التي تحتاجها؟'
        ]
      : [
          'Assignments are an important part of learning! I can help you with:\n\n📝 List of required assignments\n📅 Submission deadlines\n📊 Received grades\n💡 Study tips\n\nDo you have any assignments due soon?',
          'Let me help you manage your assignments:\n\n• Pending assignments\n• Due dates\n• Requirements for each assignment\n• Helpful resources\n\nWhat kind of help do you need?'
        ];
    
    // Enhanced randomness that actually varies between requests
    const getRandomIndex = (array) => {
      // Use true randomness for each request with additional entropy
      const now = Date.now();
      const random = Math.random();
      const entropy = now + random + message.length;
      const randomIndex = Math.floor((entropy * array.length) % array.length);
      return randomIndex;
    };
    
    // Check message content and provide contextual responses
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey') || 
        lowerMessage.includes('مرحبا') || lowerMessage.includes('السلام عليكم')) {
      return greetings[getRandomIndex(greetings)];
    }
    else if (lowerMessage.includes('course') || lowerMessage.includes('subject') || lowerMessage.includes('class') || 
             lowerMessage.includes('مادة') || lowerMessage.includes('كورس')) {
      return courseResponses[getRandomIndex(courseResponses)];
    }
    else if (lowerMessage.includes('schedule') || lowerMessage.includes('time') || lowerMessage.includes('when') || 
             lowerMessage.includes('موعد') || lowerMessage.includes('جدول') || lowerMessage.includes('وقت')) {
      return scheduleResponses[getRandomIndex(scheduleResponses)];
    }
    else if (lowerMessage.includes('attendance') || lowerMessage.includes('present') || lowerMessage.includes('absent') || 
             lowerMessage.includes('حضور') || lowerMessage.includes('غياب')) {
      return attendanceResponses[getRandomIndex(attendanceResponses)];
    }
    else if (lowerMessage.includes('assignment') || lowerMessage.includes('homework') || lowerMessage.includes('task') || 
             lowerMessage.includes('واجب') || lowerMessage.includes('مهمة')) {
      return assignmentResponses[getRandomIndex(assignmentResponses)];
    }
    // Enhanced default responses with more variety and context awareness
    else {
      // Create more personalized responses based on the actual message
      const personalizedResponse = lang === 'ar' 
        ? `أفهم أنك تسأل عن: "${message}"\n\nأنا مساعدك الذكي للجامعة وأستطيع مساعدتك في:\n\n📚 **المواد الدراسية** - معلومات مفصلة عن كل مادة\n📅 **الجداول الزمنية** - مواعيد المحاضرات والامتحانات\n📊 **تتبع الحضور** - إحصائيات حضورك في كل مادة\n📝 **الواجبات والامتحانات** - مواعيد التسليم والتحضير\n🏫 **خدمات الجامعة** - المكتبة، المختبرات، والمرافق\n\n💡 **نصيحة:** يمكنك أن تسألني أسئلة محددة مثل:\n• "ما هي مواعيد محاضراتي اليوم؟"\n• "كيف يمكنني تحسين درجاتي؟"\n• "ما هي الواجبات المطلوبة هذا الأسبوع؟"\n\nكيف يمكنني مساعدتك بشكل أكثر تحديداً؟`
        : `I understand you're asking about: "${message}"\n\nI'm your Smart Campus AI assistant and I can help you with:\n\n📚 **Academic Courses** - Detailed information about each subject\n📅 **Class Schedules** - Lecture times and exam schedules\n📊 **Attendance Tracking** - Your attendance statistics for each course\n📝 **Assignments & Exams** - Due dates and preparation tips\n🏫 **University Services** - Library, labs, and campus facilities\n\n💡 **Tip:** You can ask me specific questions like:\n• "What are my class times today?"\n• "How can I improve my grades?"\n• "What assignments are due this week?"\n\nHow can I help you more specifically?`;
      
      return personalizedResponse;
    }
  };

  try {
    // If no valid API key, use intelligent fallback responses
    if (!hasValidApiKey) {
      const reply = generateIntelligentResponse(message, lang || 'en');
      
      res.json({ 
        success: true,
        reply,
        suggestions: [
          "What are my classes today?",
          "Show my attendance status", 
          "Course information",
          "Help with assignments"
        ]
      });
      return;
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
      // For anonymous users with valid API key, use AI
      const system = `You are Smart Campus AI Assistant for Smart Campus University. Provide direct, specific answers in ${lang === 'ar' ? 'Arabic' : 'English'} about university life, courses, schedules, and academic matters. Never use generic phrases like "I understand you're asking about..." or "I can help you with...". Start with the direct answer immediately.`;

      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || "meta-llama/llama-3.3-8b-instruct",
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: message }
        ],
        max_tokens: parseInt(process.env.OPENAI_MAX_TOKENS) || 1000,
        temperature: 0.7
      });

      const reply = completion.choices?.[0]?.message?.content || generateIntelligentResponse(message, lang || 'en');
      res.json({ 
        success: true,
        reply,
        suggestions: [
          "What are my classes today?",
          "Show my attendance status", 
          "Course information",
          "Help with assignments"
        ]
      });
    }

  } catch (err) {
    console.error('❌ Chatbot error:', err?.response?.data || err?.message);
    
    // Use intelligent fallback response for any error
    const reply = generateIntelligentResponse(message, lang || 'en');
      
      res.json({ 
        success: true,
      reply,
        suggestions: [
          "What are my classes today?",
          "Show my attendance status", 
          "Course information",
          "Help with assignments"
        ]
      });
  }
});

// Enhanced chatbot endpoint with database integration
router.post('/enhanced', async (req, res) => {
  res.json({
    success: true,
    message: 'Enhanced chatbot endpoint - coming soon',
    data: {
      reply: 'Enhanced chatbot functionality will be implemented soon',
      session: null,
      suggestions: [],
      analytics: {}
    }
  });
});

// Get chat history endpoint
router.get('/history/:sessionId', async (req, res) => {
  res.json({
    success: true,
    message: 'Get chat history endpoint - coming soon',
    data: { history: [] }
  });
});

// Get user sessions endpoint
router.get('/sessions', async (req, res) => {
  res.json({
    success: true,
    message: 'Get user sessions endpoint - coming soon',
    data: { sessions: [] }
  });
});

// Get suggestions endpoint
router.get('/suggestions', async (req, res) => {
  res.json({
    success: true,
    message: 'Get suggestions endpoint - coming soon',
    data: { suggestions: [] }
  });
});

// Get FAQ endpoint
router.get('/faq', async (req, res) => {
  res.json({
    success: true,
    message: 'Get FAQ endpoint - coming soon',
    data: { faqItems: [] }
  });
});

// Clear chat history endpoint
router.delete('/history/:sessionId', async (req, res) => {
  res.json({
    success: true,
    message: 'Clear chat history endpoint - coming soon'
  });
});

// Track feedback endpoint
router.post('/feedback', async (req, res) => {
  res.json({
    success: true,
    message: 'Track feedback endpoint - coming soon'
  });
});

export default router;
