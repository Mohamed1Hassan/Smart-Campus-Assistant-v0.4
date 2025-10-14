import { useState, useEffect, useLayoutEffect } from 'react';
import { motion } from 'framer-motion';
import { Trash2, Bot, Menu, X } from 'lucide-react';
import DashboardLayout from '../components/common/DashboardLayout';
import ChatContainer from '../components/professor/chatbot/ChatContainer';
import ChatInput from '../components/professor/chatbot/ChatInput';
import QuickPrompts from '../components/professor/chatbot/QuickPrompts';
import Toast from '../components/Toast';
import ErrorBoundary from '../components/ErrorBoundary';
import { ChatMessage } from '../components/professor/chatbot/ChatMessage';

interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

// Mock AI responses for different types of queries
const getAIResponse = (userMessage: string): string => {
  const message = userMessage.toLowerCase();
  
  if (message.includes('summarize') || message.includes('summary')) {
    return `Here's a comprehensive summary of your lecture:

**Key Topics Covered:**
• Introduction to the main concepts
• Detailed explanations with examples
• Practical applications and use cases
• Common challenges and solutions

**Main Takeaways:**
• Students should understand the fundamental principles
• Key formulas and methodologies were discussed
• Real-world applications were demonstrated

**Next Steps:**
• Review the supplementary materials
• Complete the assigned exercises
• Prepare for the upcoming quiz

Would you like me to elaborate on any specific topic or create quiz questions based on this content?`;
  }
  
  if (message.includes('quiz') || message.includes('question')) {
    return `Here are 5 quiz questions for your course:

**1. Multiple Choice**
What is the primary purpose of [topic]?
A) Option A
B) Option B  
C) Option C
D) Option D
*Correct Answer: B*

**2. True/False**
[Statement about topic] is always true.
*Correct Answer: False*

**3. Short Answer**
Explain the concept of [topic] in 2-3 sentences.
*Sample Answer: [Detailed explanation]*

**4. Problem Solving**
Calculate [specific problem] given the following parameters...
*Solution: [Step-by-step solution]*

**5. Application**
How would you apply [concept] in a real-world scenario?
*Sample Answer: [Practical application example]*

Would you like me to generate more questions or create an exam with different difficulty levels?`;
  }
  
  if (message.includes('explain') || message.includes('concept')) {
    return `Let me explain this concept in simple terms:

**What is it?**
[Clear, simple definition]

**Why is it important?**
• [Reason 1]
• [Reason 2]
• [Reason 3]

**How does it work?**
1. [Step 1]
2. [Step 2]
3. [Step 3]

**Real-world Example:**
[Concrete example that students can relate to]

**Common Misconceptions:**
• [Misconception 1] - Actually, [correction]
• [Misconception 2] - The truth is [correction]

**Key Takeaway:**
[One-sentence summary of the most important point]

Would you like me to provide more examples or create visual aids to help explain this concept?`;
  }
  
  if (message.includes('exam') || message.includes('assessment')) {
    return `Here's a comprehensive exam structure for your course:

**Exam Format (2 hours)**
• Multiple Choice: 20 questions (40 points)
• Short Answer: 5 questions (30 points)
• Problem Solving: 3 questions (30 points)

**Topics to Cover:**
• [Topic 1]: 25% of exam
• [Topic 2]: 30% of exam
• [Topic 3]: 25% of exam
• [Topic 4]: 20% of exam

**Sample Questions:**

**Multiple Choice:**
1. [Question with 4 options]
2. [Question with 4 options]

**Short Answer:**
1. Define [concept] and provide two examples.
2. Compare and contrast [concept A] and [concept B].

**Problem Solving:**
1. [Detailed problem with multiple parts]

**Grading Rubric:**
• Excellent (90-100%): [Criteria]
• Good (80-89%): [Criteria]
• Satisfactory (70-79%): [Criteria]
• Needs Improvement (<70%): [Criteria]

Would you like me to create more questions or adjust the difficulty level?`;
  }
  
  if (message.includes('assignment') || message.includes('project')) {
    return `Here are some engaging assignment ideas for your course:

**Assignment 1: Research Project**
• Topic: [Specific research topic]
• Length: 5-7 pages
• Requirements: [Detailed requirements]
• Due Date: [Suggested timeline]

**Assignment 2: Practical Application**
• Objective: Apply [concept] to solve [real problem]
• Deliverables: [List of deliverables]
• Assessment: [Grading criteria]

**Assignment 3: Group Presentation**
• Topic: [Presentation topic]
• Duration: 15-20 minutes
• Group Size: 3-4 students
• Format: [Presentation format]

**Assignment 4: Case Study Analysis**
• Case: [Case study description]
• Questions: [Analysis questions]
• Submission: [Format requirements]

**Grading Breakdown:**
• Content Quality: 40%
• Critical Thinking: 30%
• Presentation: 20%
• Timeliness: 10%

Would you like me to develop any of these assignments further or create additional options?`;
  }
  
  if (message.includes('rubric') || message.includes('grading')) {
    return `Here's a comprehensive grading rubric for your assignment:

**Excellent (A: 90-100%)**
• Demonstrates exceptional understanding
• Shows original thinking and analysis
• Exceeds all requirements
• Clear, professional presentation

**Good (B: 80-89%)**
• Shows solid understanding
• Meets all requirements
• Some original insights
• Good presentation quality

**Satisfactory (C: 70-79%)**
• Basic understanding demonstrated
• Meets most requirements
• Limited original analysis
• Adequate presentation

**Needs Improvement (D: 60-69%)**
• Minimal understanding shown
• Missing key requirements
• Little to no analysis
• Poor presentation

**Unsatisfactory (F: <60%)**
• Fails to demonstrate understanding
• Major requirements missing
• No analysis provided
• Unacceptable presentation

**Specific Criteria:**
• Content Accuracy: 25%
• Critical Thinking: 25%
• Organization: 20%
• Writing Quality: 15%
• Creativity: 15%

Would you like me to customize this rubric for a specific assignment type?`;
  }
  
  // Default response for other queries
  return `I understand you're asking about "${userMessage}". 

As your AI teaching assistant, I can help you with:

📚 **Course Content**
• Summarize lectures and materials
• Explain complex concepts simply
• Create study guides and outlines

📝 **Assessment Tools**
• Generate quiz and exam questions
• Create assignment ideas and rubrics
• Design grading criteria

💡 **Teaching Support**
• Suggest teaching strategies
• Provide activity ideas
• Help with lesson planning

🎯 **Student Engagement**
• Create interactive content
• Suggest discussion topics
• Design group activities

Could you be more specific about what you'd like help with? For example:
• "Create 5 multiple choice questions about [topic]"
• "Explain [concept] for beginners"
• "Suggest assignment ideas for [course]"

I'm here to make your teaching more effective and efficient!`;
};

export default function ProfessorChatbot() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showQuickPrompts, setShowQuickPrompts] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Load messages from localStorage on component mount
  useEffect(() => {
    const savedMessages = localStorage.getItem('professor-chatbot-messages');
    if (savedMessages) {
      try {
        const parsedMessages = JSON.parse(savedMessages).map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }));
        setMessages(parsedMessages);
      } catch (error) {
        console.error('Error loading chat messages from localStorage:', error);
      }
    }
  }, []);

  // Reset page scroll position to top when component mounts
  useLayoutEffect(() => {
    // Reset page scroll to top immediately when component mounts
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    
    // Also reset the main dashboard container scroll
    const mainElement = document.querySelector('main.dashboard-scroll');
    if (mainElement) {
      mainElement.scrollTop = 0;
    }
  }, []);

  // Reset scroll position to top after messages are loaded from localStorage
  useEffect(() => {
    // Only reset scroll when messages are first loaded from localStorage
    if (messages.length > 0) {
      // Use a small delay to ensure DOM is ready, then reset scroll
      const timer = setTimeout(() => {
        window.scrollTo(0, 0);
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
        
        // Also reset the main dashboard container scroll
        const mainElement = document.querySelector('main.dashboard-scroll');
        if (mainElement) {
          mainElement.scrollTop = 0;
        }
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, []); // Only run once on mount, not when messages change

  // Save messages to localStorage whenever messages change
  useEffect(() => {
    localStorage.setItem('professor-chatbot-messages', JSON.stringify(messages));
  }, [messages]);

  const addToast = (message: string, type: ToastMessage['type'] = 'info') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) {
      addToast('Please enter a message before sending', 'warning');
      return;
    }

    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text,
      sender: 'professor',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Call the real backend API
      const response = await fetch('http://localhost:3001/api/chat/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text,
          lang: 'en'
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success) {
        const aiResponse: ChatMessage = {
          id: (Date.now() + 1).toString(),
          text: data.reply,
          sender: 'ai',
          timestamp: new Date()
        };

        setMessages(prev => [...prev, aiResponse]);
      } else {
        throw new Error(data.error || 'Failed to get AI response');
      }
    } catch (error) {
      console.error('Error calling chatbot API:', error);
      
      // Fallback to mock response if API fails
      const aiResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: getAIResponse(text),
        sender: 'ai',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiResponse]);
      addToast('Using offline mode - API connection failed', 'warning');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePromptSelect = (prompt: string) => {
    handleSendMessage(prompt);
  };

  const handleClearChat = () => {
    if (window.confirm('Are you sure you want to clear all chat messages? This action cannot be undone.')) {
      setMessages([]);
      localStorage.removeItem('professor-chatbot-messages');
      addToast('Chat cleared successfully', 'success');
    }
  };

  return (
    <ErrorBoundary>
      <DashboardLayout 
        userName="Dr. Sarah Johnson"
        userType="professor"
        showSyncButton={false}
      >
        <div className="h-full flex flex-col">
          {/* Page Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white dark:bg-cardDark border-b border-gray-200 dark:border-gray-700 p-6"
          >
            <div className="flex items-center gap-6 mb-6">
              <motion.div 
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg"
              >
                <Bot className="w-9 h-9 text-white" />
              </motion.div>
              <div className="flex-1">
                <motion.h1 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-textDark mb-2"
                >
                  AI Teaching Assistant
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-gray-600 dark:text-mutedDark text-lg lg:text-xl"
                >
                  Ask questions, generate materials, and simplify your teaching workflow
                </motion.p>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {/* Mobile Quick Prompts Toggle */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowQuickPrompts(!showQuickPrompts)}
                  className="lg:hidden p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  {showQuickPrompts ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleClearChat}
                  className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors font-medium"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Clear Chat</span>
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Main Chat Interface */}
          <div className="flex-1 flex overflow-hidden">
            {/* Chat Area */}
            <div className="flex-1 flex flex-col">
              <ChatContainer messages={messages} isLoading={isLoading} />
              <ChatInput 
                onSendMessage={handleSendMessage}
                isLoading={isLoading}
              />
            </div>

            {/* Quick Prompts Sidebar */}
            <div className={`hidden lg:block w-80 border-l border-gray-200 dark:border-gray-700 p-6 overflow-y-auto ${
              showQuickPrompts ? 'block' : 'hidden'
            }`}>
              <QuickPrompts 
                onPromptSelect={handlePromptSelect}
                isVisible={true}
              />
            </div>
          </div>

          {/* Mobile Quick Prompts */}
          {showQuickPrompts && (
            <div className="lg:hidden border-t border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-cardDark">
              <QuickPrompts 
                onPromptSelect={handlePromptSelect}
                isVisible={true}
              />
            </div>
          )}
        </div>

        {/* Toast Notifications */}
        {toasts.map(toast => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => removeToast(toast.id)}
          />
        ))}

      </DashboardLayout>
    </ErrorBoundary>
  );
}
