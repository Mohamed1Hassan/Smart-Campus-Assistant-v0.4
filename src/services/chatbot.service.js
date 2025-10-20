// Chatbot Service - JavaScript version for server
import OpenAI from 'openai';

export class ChatbotService {
  constructor(prisma) {
    this.prisma = prisma;
    
    // Only initialize OpenAI if API key is properly configured
    if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
        baseURL: process.env.OPENAI_BASE_URL || 'https://openrouter.ai/api/v1',
        defaultHeaders: {
          'HTTP-Referer': process.env.OPENROUTER_SITE_URL || 'http://localhost:5173',
          'X-Title': process.env.OPENROUTER_SITE_NAME || 'Smart Campus Assistant'
        }
      });
      this.hasValidApiKey = true;
    } else {
      console.warn('⚠️ OpenAI API key not configured - using fallback responses');
      this.hasValidApiKey = false;
    }
  }

  /**
   * Process a chat message and generate response
   */
  async processMessage(request, userId) {
    try {
      const { message, language = 'en', context = {} } = request;
      
      // Build context for AI
      const aiContext = await this.buildContext(userId, language);
      
      // Generate AI response
      const aiResponse = await this.generateAIResponse(message, aiContext, language);
      
      // Create response object
      const response = {
        message: {
          id: Date.now(),
          content: aiResponse,
          language: language,
          responseTime: 0,
          metadata: {
            type: 'ai_generated',
            model: process.env.OPENAI_MODEL || 'meta-llama/llama-3.3-8b-instruct'
          }
        },
        session: {
          id: 1,
          language: language,
          lastMessageAt: new Date()
        },
        suggestions: this.getSuggestions(language),
        analytics: {}
      };

      return response;
    } catch (error) {
      console.error('Error processing message:', error);
      
      // Fallback response
      const fallbackResponse = language === 'ar' 
        ? 'عذراً، حدث خطأ في النظام. حاول مرة أخرى بعد قليل.'
        : 'Sorry, there was an error. Please try again in a moment.';
      
      return {
        message: {
          id: Date.now(),
          content: fallbackResponse,
          language: language,
          responseTime: 0,
          metadata: { type: 'fallback' }
        },
        session: { id: 1, language: language },
        suggestions: this.getSuggestions(language),
        analytics: {}
      };
    }
  }

  /**
   * Build context for AI processing
   */
  async buildContext(userId, language) {
    const context = {
      userProfile: { role: 'student' },
      timeContext: {
        currentTime: new Date(),
        semester: this.getCurrentSemester(),
        academicYear: this.getCurrentAcademicYear()
      },
      userCourses: [],
      systemContext: {
        announcements: [],
        upcomingEvents: [],
        systemStatus: 'operational'
      }
    };

    try {
      // Get user profile if userId is provided
      if (userId) {
        // Convert userId to integer if it's a string
        const userIdInt = typeof userId === 'string' ? parseInt(userId) : userId;
        
        // Skip database lookup for test users or invalid IDs
        if (isNaN(userIdInt) || userIdInt <= 0) {
          console.log('Skipping database lookup for test user or invalid ID:', userId);
        } else {
          const user = await this.prisma.user.findUnique({
            where: { id: userIdInt },
            include: {
              enrollments: {
                include: {
                  course: {
                    include: {
                      professor: true,
                      schedules: true
                    }
                  }
                }
              }
            }
          });

          if (user) {
            context.userProfile.role = user.role;
            
            // Add user courses
            if (user.enrollments && user.enrollments.length > 0) {
              context.userCourses = user.enrollments.map(enrollment => ({
                courseId: enrollment.course.id,
                courseCode: enrollment.course.courseCode,
                courseName: enrollment.course.courseName,
                professorName: `${enrollment.course.professor.firstName} ${enrollment.course.professor.lastName}`,
                schedule: enrollment.course.schedules,
                assignments: [],
                announcements: []
              }));
            }
          }
        }
      }
    } catch (error) {
      console.error('Error building context:', error);
    }

    return context;
  }

  /**
   * Generate AI response using DeepSeek model
   */
  async generateAIResponse(message, context, language) {
    // If no valid API key, use intelligent fallback
    if (!this.hasValidApiKey) {
      return this.getIntelligentFallbackResponse(message, context, language);
    }

    try {
      // Build system prompt
      const systemPrompt = this.buildSystemPrompt(language, context);
      
      // Build user context
      const userContext = this.buildUserContext(message, context, language);
      
      // Call OpenAI API with Llama 3.3 8B model
      const completion = await this.openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'meta-llama/llama-3.3-8b-instruct',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userContext }
        ],
        max_tokens: parseInt(process.env.OPENAI_MAX_TOKENS) || 1000,
        temperature: 0.7,
        presence_penalty: 0.1,
        frequency_penalty: 0.1
      });

      return completion.choices[0]?.message?.content || this.getIntelligentFallbackResponse(message, context, language);
    } catch (error) {
      console.error('Error generating AI response:', error);
      return this.getIntelligentFallbackResponse(message, context, language);
    }
  }

  /**
   * Build system prompt with university context
   */
  buildSystemPrompt(language, context) {
    const basePrompts = {
      en: `You are Smart Campus AI Assistant, an expert university assistant for Smart Campus University. You provide direct, specific answers without generic phrases.

UNIVERSITY: Smart Campus University
ROLE: ${context.userProfile?.role || 'student'}
SEMESTER: ${context.timeContext?.semester || 'Current semester'}
ACADEMIC YEAR: ${context.timeContext?.academicYear || 'Current academic year'}

EXPERTISE AREAS:
• Course schedules, locations, and professor information
• Attendance tracking and policies
• Assignment deadlines and submission requirements
• Exam schedules and preparation strategies
• Grade tracking and academic performance
• University services (library, labs, facilities)
• Academic policies and procedures

RESPONSE RULES:
1. Give direct answers immediately - no "I understand you're asking about..."
2. Use specific information from the context provided
3. Provide actionable steps when relevant
4. Use bullet points for clarity
5. Be concise but comprehensive

FORBIDDEN PHRASES:
- "I understand you're asking about..."
- "I can help you with..."
- "Let me assist you with..."
- "I'm here to help you with..."

ALWAYS start with the direct answer to the question.`,
      
      ar: `أنت مساعد الحرم الذكي، خبير مساعد جامعي لجامعة الحرم الذكي. تقدم إجابات مباشرة ومحددة بدون عبارات عامة.

الجامعة: جامعة الحرم الذكي
الدور: ${context.userProfile?.role || 'طالب'}
الفصل: ${context.timeContext?.semester || 'الفصل الحالي'}
السنة الأكاديمية: ${context.timeContext?.academicYear || 'السنة الأكاديمية الحالية'}

مجالات الخبرة:
• جداول المواد والمواقع ومعلومات الأساتذة
• تتبع الحضور والسياسات
• مواعيد الواجبات ومتطلبات التسليم
• جداول الامتحانات واستراتيجيات التحضير
• تتبع الدرجات والأداء الأكاديمي
• خدمات الجامعة (المكتبة، المختبرات، المرافق)
• السياسات والإجراءات الأكاديمية

قواعد الرد:
1. أعط إجابات مباشرة فوراً - لا تقل "أفهم أنك تسأل عن..."
2. استخدم معلومات محددة من السياق المقدم
3. قدم خطوات قابلة للتنفيذ عند الحاجة
4. استخدم النقاط للوضوح
5. كن مختصراً ولكن شاملاً

العبارات المحظورة:
- "أفهم أنك تسأل عن..."
- "يمكنني مساعدتك في..."
- "دعني أساعدك في..."
- "أنا هنا لمساعدتك في..."

ابدأ دائماً بالإجابة المباشرة على السؤال.`
    };

    return basePrompts[language] || basePrompts.en;
  }

  /**
   * Build user context for AI
   */
  buildUserContext(message, context, language) {
    let userContext = `QUESTION: "${message}"\n\n`;
    
    // Add Smart Campus context
    userContext += `SMART CAMPUS UNIVERSITY:
- Institution: Smart Campus University
- Platform: Comprehensive campus management system
- Current Time: ${new Date().toLocaleString()}
- Academic Period: ${context.timeContext?.semester || 'Current semester'} ${context.timeContext?.academicYear || 'Current academic year'}

`;
    
    // Add user profile context
    if (context.userProfile) {
      userContext += `USER INFO:
- Role: ${context.userProfile.role}
- Courses Enrolled: ${context.userCourses?.length || 0}
- Language: ${language}
- Portal: ${context.userProfile.role === 'student' ? 'Student Portal' : 'Professor Portal'}

`;
    }

    // Add user courses if available
    if (context.userCourses && context.userCourses.length > 0) {
      userContext += `ENROLLED COURSES:\n`;
      context.userCourses.forEach((course, index) => {
        userContext += `${index + 1}. ${course.courseName} (${course.courseCode})
   - Professor: ${course.professorName}
   - Sessions: ${course.schedule?.length || 0}
   - Active Assignments: ${course.assignments?.length || 0}
   - Recent Announcements: ${course.announcements?.length || 0}\n`;
      });
      userContext += '\n';
    }

    // Add specific university services and facilities
    userContext += `CAMPUS SERVICES:
- Library: 24/7 digital access, study rooms, research databases
- Academic Support: Tutoring center, study groups, writing lab
- Student Services: Registration, financial aid, career counseling
- IT Support: Technical help desk, software licenses, WiFi
- Health Center: Medical services, counseling, wellness programs
- Facilities: Computer labs, auditoriums, sports complex, dining halls

ACADEMIC POLICIES:
- Attendance: Minimum 75% required for course completion
- Assignments: Late submissions accepted with penalty
- Exams: Midterm and final exams scheduled per academic calendar
- Grades: A-F scale with GPA calculation
- Academic Integrity: Zero tolerance for plagiarism

`;

    userContext += `RESPOND in ${language === 'ar' ? 'Arabic' : 'English'} with direct, specific information using the context above.`;
    
    return userContext;
  }

  /**
   * Get intelligent fallback response when AI is not available
   */
  getIntelligentFallbackResponse(message, context, language) {
    const lowerMessage = message.toLowerCase();
    
    // Check if it's a greeting
    if (this.matchesPattern(lowerMessage, ['hello', 'hi', 'hey', 'مرحبا', 'السلام عليكم'])) {
      return language === 'ar' 
        ? 'مرحبا! أنا مساعدك الذكي للحرم الجامعي. يمكنني مساعدتك في:\n\n📚 معلومات المواد والجداول\n📊 تتبع الحضور والدرجات\n📝 الواجبات والامتحانات\n🏫 خدمات الجامعة\n\nكيف يمكنني مساعدتك اليوم؟'
        : 'Hello! I\'m your Smart Campus AI assistant. I can help you with:\n\n📚 Course information and schedules\n📊 Attendance and grade tracking\n📝 Assignments and exams\n🏫 University services\n\nHow can I assist you today?';
    }
    
    // Check if it's about courses
    if (this.matchesPattern(lowerMessage, ['course', 'subject', 'class', 'مادة', 'كورس'])) {
      const courseInfo = context.userCourses && context.userCourses.length > 0 
        ? `\n\n📋 Your enrolled courses:\n${context.userCourses.map(c => `• ${c.courseName} (${c.courseCode})`).join('\n')}`
        : '\n\n📋 Check the courses section to see all your enrolled courses.';
      
      return language === 'ar' 
        ? `يمكنني مساعدتك في معلومات المواد!${courseInfo}\n\n💡 يمكنك:\n• عرض تفاصيل كل مادة\n• رؤية الأستاذ المسؤول\n• معرفة الجدول الزمني\n• تتبع الواجبات والدرجات`
        : `I can help you with course information!${courseInfo}\n\n💡 You can:\n• View course details\n• See professor information\n• Check schedules\n• Track assignments and grades`;
    }
    
    // Check if it's about schedule
    if (this.matchesPattern(lowerMessage, ['schedule', 'time', 'when', 'موعد', 'جدول', 'وقت'])) {
      return language === 'ar' 
        ? 'يمكنني مساعدتك في جدولك! تحقق من قسم الجدول لرؤية:\n\n📅 جميع محاضراتك\n⏰ الأوقات والمواعيد\n📍 المواقع والقاعات\n📚 تفاصيل المواد\n\n💡 يمكنك أيضاً رؤية الجدول الأسبوعي والشهري.'
        : 'I can help you with your schedule! Check the schedule section to see:\n\n📅 All your classes\n⏰ Times and dates\n📍 Locations and rooms\n📚 Course details\n\n💡 You can also view weekly and monthly schedules.';
    }
    
    // Check if it's about attendance
    if (this.matchesPattern(lowerMessage, ['attendance', 'present', 'absent', 'حضور', 'غياب'])) {
      return language === 'ar' 
        ? 'يمكنني مساعدتك في تتبع الحضور! تحقق من قسم الحضور لرؤية:\n\n✅ سجل الحضور\n📊 إحصائيات الحضور\n📅 مواعيد المحاضرات\n⚠️ تحذيرات الغياب\n\n💡 حافظ على نسبة حضور جيدة للنجاح!'
        : 'I can help you with attendance tracking! Check the attendance section to see:\n\n✅ Attendance records\n📊 Attendance statistics\n📅 Class schedules\n⚠️ Absence warnings\n\n💡 Maintain good attendance for success!';
    }
    
    // Check if it's about assignments
    if (this.matchesPattern(lowerMessage, ['assignment', 'homework', 'task', 'واجب', 'مهمة'])) {
      return language === 'ar' 
        ? 'يمكنني مساعدتك في الواجبات! تحقق من قسم الواجبات لرؤية:\n\n📝 الواجبات المطلوبة\n📅 مواعيد التسليم\n📊 الدرجات المستلمة\n💡 نصائح للدراسة\n\n💡 لا تنس تسليم الواجبات في الوقت المحدد!'
        : 'I can help you with assignments! Check the assignments section to see:\n\n📝 Required assignments\n📅 Submission deadlines\n📊 Received grades\n💡 Study tips\n\n💡 Don\'t forget to submit assignments on time!';
    }
    
    // Check if it's about grades
    if (this.matchesPattern(lowerMessage, ['grade', 'score', 'mark', 'درجة', 'علامة'])) {
      return language === 'ar' 
        ? 'يمكنني مساعدتك في تتبع الدرجات! تحقق من قسم الدرجات لرؤية:\n\n📊 درجاتك في كل مادة\n📈 تقدمك الأكاديمي\n📋 تقارير الأداء\n🎯 أهداف التحسين\n\n💡 تابع درجاتك بانتظام لتحقيق أفضل النتائج!'
        : 'I can help you with grade tracking! Check the grades section to see:\n\n📊 Your grades in each course\n📈 Academic progress\n📋 Performance reports\n🎯 Improvement goals\n\n💡 Monitor your grades regularly for best results!';
    }
    
    // Default helpful response
    return language === 'ar' 
      ? 'أنا هنا لمساعدتك في احتياجاتك الجامعية! يمكنني مساعدتك في:\n\n📚 معلومات المواد والجداول\n📊 تتبع الحضور والدرجات\n📝 الواجبات والامتحانات\n🏫 خدمات الجامعة\n📞 معلومات الاتصال\n\n💡 اسألني عن أي شيء متعلق بالجامعة!'
      : 'I\'m here to help you with your university needs! I can assist you with:\n\n📚 Course information and schedules\n📊 Attendance and grade tracking\n📝 Assignments and exams\n🏫 University services\n📞 Contact information\n\n💡 Ask me anything about university life!';
  }

  /**
   * Get fallback response when AI fails
   */
  getFallbackResponse(message, language) {
    return this.getIntelligentFallbackResponse(message, {}, language);
  }

  /**
   * Check if message matches any of the patterns
   */
  matchesPattern(message, patterns) {
    return patterns.some(pattern => message.includes(pattern));
  }

  /**
   * Get suggestions based on language
   */
  getSuggestions(language) {
    const suggestions = {
      en: [
        "What are my classes today?",
        "Show my attendance status",
        "Course information",
        "Help with assignments",
        "Schedule information"
      ],
      ar: [
        "ما هي محاضراتي اليوم؟",
        "أظهر حالة حضوري",
        "معلومات المادة",
        "مساعدة في الواجبات",
        "معلومات الجدول"
      ]
    };
    return suggestions[language] || suggestions.en;
  }

  /**
   * Get current semester
   */
  getCurrentSemester() {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    
    if (month >= 8 && month <= 11) {
      return `Fall ${year}`;
    } else if (month >= 0 && month <= 4) {
      return `Spring ${year}`;
    } else {
      return `Summer ${year}`;
    }
  }

  /**
   * Get current academic year
   */
  getCurrentAcademicYear() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    
    if (month >= 8) {
      return `${year}-${year + 1}`;
    } else {
      return `${year - 1}-${year}`;
    }
  }
}
