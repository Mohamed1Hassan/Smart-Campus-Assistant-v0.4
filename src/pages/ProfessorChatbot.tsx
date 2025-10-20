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

// Note: Mock responses have been removed to ensure real AI integration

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

  // Language detection function
  const detectLanguage = (text: string): 'ar' | 'en' => {
    // Check if text contains Arabic characters (Unicode range \u0600-\u06FF)
    const arabicRegex = /[\u0600-\u06FF]/;
    return arabicRegex.test(text) ? 'ar' : 'en';
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) {
      addToast('Please enter a message before sending', 'warning');
      return;
    }

    // Detect language from user input
    const detectedLanguage = detectLanguage(text);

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
      console.log('Sending request to:', 'http://localhost:3001/api/chatbot/message');
      console.log('Request body:', { message: text, lang: detectedLanguage, userId: 'professor-1' });
      
      const response = await fetch('http://localhost:3001/api/chatbot/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text,
          lang: detectedLanguage,
          userId: 'professor-1'  // or get from auth context
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('API Response:', data);
      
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
      console.error('API Error Details:', error);
      console.error('Error calling chatbot API:', error);
      
      // Show error message instead of fallback mock response
      const errorResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: `I apologize, but I'm having trouble connecting to the AI service right now. Please try again in a moment. If the problem persists, please contact support.\n\nError: ${error instanceof Error ? error.message : 'Unknown error'}`,
        sender: 'ai',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, errorResponse]);
      addToast('AI service temporarily unavailable', 'error');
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
        <div className="flex flex-col">
          {/* Page Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white dark:bg-cardDark rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8"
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
