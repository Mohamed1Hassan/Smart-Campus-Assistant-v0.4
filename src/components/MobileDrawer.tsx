import React, { useEffect, useRef } from 'react';
import { X, Home, Calendar, UserCheck, Bot, Bell, User, BookOpen, Radio } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  userType?: 'student' | 'professor';
}

const studentMenuItems = [
  { icon: Home, label: 'Dashboard', path: '/student-dashboard' },
  { icon: Calendar, label: 'My Schedule', path: '/schedule' },
  { icon: UserCheck, label: 'Attendance', path: '/attendance' },
  { icon: Bot, label: 'AI Assistant', path: '/student-ai-assistant' },
  { icon: Bell, label: 'Notifications', path: '/student-notifications' },
  { icon: User, label: 'Profile', path: '/profile' },
];

const professorMenuItems = [
  { icon: Home, label: 'Dashboard', path: '/professor-dashboard' },
  { icon: Calendar, label: 'My Courses', path: '/professor-courses' },
  { icon: UserCheck, label: 'Attendance', path: '/professor-attendance' },
  { icon: Bot, label: 'Chatbot', path: '/professor-chatbot' },
  { icon: Bell, label: 'Notifications', path: '/professor-notifications' },
  { icon: User, label: 'Profile', path: '/professor-profile' },
];

const bottomMenuItems = [
  { icon: BookOpen, label: 'Reshbr.', path: '/reshbr' },
  { icon: Radio, label: 'OVVP', path: '/ovvp' },
];

export default function MobileDrawer({ isOpen, onClose, userType = 'student' }: MobileDrawerProps) {
  const location = useLocation();
  const drawerRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  const menuItems = userType === 'student' ? studentMenuItems : professorMenuItems;

  // Focus management
  useEffect(() => {
    if (isOpen) {
      // Store the currently focused element
      previousActiveElement.current = document.activeElement as HTMLElement;
      
      // Focus the drawer
      setTimeout(() => {
        drawerRef.current?.focus();
      }, 100);
    } else if (previousActiveElement.current) {
      // Restore focus when drawer closes
      previousActiveElement.current.focus();
    }
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  // Handle click outside
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Handle menu item click
  const handleMenuItemClick = () => {
    onClose();
  };

  const drawerVariants = {
    closed: {
      x: '-100%',
      transition: {
        type: 'tween',
        duration: 0.3,
        ease: 'easeInOut',
      },
    },
    open: {
      x: 0,
      transition: {
        type: 'tween',
        duration: 0.3,
        ease: 'easeInOut',
      },
    },
  };

  const backdropVariants = {
    closed: {
      opacity: 0,
      transition: {
        duration: 0.3,
      },
    },
    open: {
      opacity: 1,
      transition: {
        duration: 0.3,
      },
    },
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            variants={backdropVariants}
            initial="closed"
            animate="open"
            exit="closed"
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={handleBackdropClick}
            aria-hidden="true"
          />

          {/* Drawer */}
          <motion.div
            ref={drawerRef}
            variants={drawerVariants}
            initial="closed"
            animate="open"
            exit="closed"
            className="fixed inset-y-0 left-0 w-64 bg-white dark:bg-cardDark border-r border-gray-200 dark:border-gray-700 z-50 flex flex-col focus:outline-none"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            tabIndex={-1}
          >
            {/* Header */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-white" strokeWidth={2.5} />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-gray-800 dark:text-textDark leading-tight">
                    Smart Campus
                  </h1>
                  <p className="text-sm text-gray-600 dark:text-mutedDark">Assistant</p>
                </div>
              </div>
              
              <button
                onClick={onClose}
                className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
              {menuItems.map((item, index) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <motion.div
                    key={item.path}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link
                      to={item.path}
                      onClick={handleMenuItemClick}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 min-h-[44px] ${
                        isActive
                          ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                          : 'text-gray-700 dark:text-textDark hover:bg-gray-50 dark:hover:bg-gray-700/50'
                      }`}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" strokeWidth={2} />
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            {/* Bottom Menu */}
            <div className="px-4 py-6 border-t border-gray-200 dark:border-gray-700 space-y-1">
              {bottomMenuItems.map((item, index) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <motion.div
                    key={item.path}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: (menuItems.length + index) * 0.1 }}
                  >
                    <Link
                      to={item.path}
                      onClick={handleMenuItemClick}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 min-h-[44px] ${
                        isActive
                          ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                          : 'text-gray-700 dark:text-textDark hover:bg-gray-50 dark:hover:bg-gray-700/50'
                      }`}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" strokeWidth={2} />
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
