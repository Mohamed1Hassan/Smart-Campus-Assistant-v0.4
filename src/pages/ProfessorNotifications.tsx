import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, CheckCheck, Trash2, RefreshCw } from 'lucide-react';
import DashboardLayout from '../components/common/DashboardLayout';
import FilterBar, { FilterType } from '../components/professor/notifications/FilterBar';
import NotificationsList from '../components/professor/notifications/NotificationsList';
import EmptyState from '../components/professor/notifications/EmptyState';
import ConfirmationModal from '../components/professor/notifications/ConfirmationModal';
import { ToastContainer, ToastType } from '../components/professor/notifications/Toast';
import { NotificationItem } from '../components/professor/notifications/NotificationCard';
import ErrorBoundary from '../components/ErrorBoundary';

// Mock notification data
const mockNotifications: NotificationItem[] = [
  {
    id: '1',
    type: 'submission',
    title: 'New Assignment Submitted',
    description: 'Ahmed Hassan submitted AI Project - Final Report.',
    timestamp: '5 minutes ago',
    read: false,
    studentName: 'Ahmed Hassan',
    courseName: 'AI Project'
  },
  {
    id: '2',
    type: 'message',
    title: 'New Message Received',
    description: 'Sara Mohamed asked a question about the Machine Learning assignment.',
    timestamp: '15 minutes ago',
    read: false,
    studentName: 'Sara Mohamed',
    courseName: 'Machine Learning'
  },
  {
    id: '3',
    type: 'assignment',
    title: 'Assignment Reminder',
    description: 'Data Structures Project deadline is in 2 days.',
    timestamp: '1 hour ago',
    read: true,
    courseName: 'Data Structures'
  },
  {
    id: '4',
    type: 'schedule',
    title: 'Class Schedule Update',
    description: 'Operating Systems class moved from Room 205 to Room 301.',
    timestamp: '2 hours ago',
    read: false,
    courseName: 'Operating Systems'
  },
  {
    id: '5',
    type: 'system',
    title: 'System Maintenance Alert',
    description: 'LMS will be under maintenance tonight from 11 PM to 2 AM.',
    timestamp: '3 hours ago',
    read: true
  },
  {
    id: '6',
    type: 'submission',
    title: 'Lab Report Submitted',
    description: 'Omar Ali submitted Database Systems Lab Report #3.',
    timestamp: '4 hours ago',
    read: true,
    studentName: 'Omar Ali',
    courseName: 'Database Systems'
  },
  {
    id: '7',
    type: 'message',
    title: 'Question About Grading',
    description: 'Fatima Ahmed has a question about her recent quiz grade.',
    timestamp: '6 hours ago',
    read: false,
    studentName: 'Fatima Ahmed',
    courseName: 'Software Engineering'
  },
  {
    id: '8',
    type: 'assignment',
    title: 'Assignment Deadline Extended',
    description: 'Machine Learning Project deadline extended by 2 days.',
    timestamp: '1 day ago',
    read: true,
    courseName: 'Machine Learning'
  },
  {
    id: '9',
    type: 'submission',
    title: 'Quiz Completed',
    description: 'Youssef Ibrahim completed the Linear Algebra Quiz #3.',
    timestamp: '2 days ago',
    read: false,
    studentName: 'Youssef Ibrahim',
    courseName: 'Linear Algebra'
  },
  {
    id: '10',
    type: 'message',
    title: 'Office Hours Request',
    description: 'Nour Hassan requested an office hours appointment for next week.',
    timestamp: '3 days ago',
    read: true,
    studentName: 'Nour Hassan',
    courseName: 'Data Structures'
  }
];

interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}

export default function ProfessorNotifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [showClearModal, setShowClearModal] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Load notifications from localStorage on component mount
  useEffect(() => {
    const savedNotifications = localStorage.getItem('professor-notifications');
    if (savedNotifications) {
      try {
        setNotifications(JSON.parse(savedNotifications));
      } catch (error) {
        console.error('Error loading notifications:', error);
        setNotifications(mockNotifications);
      }
    } else {
      setNotifications(mockNotifications);
    }
  }, []);

  // Save notifications to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('professor-notifications', JSON.stringify(notifications));
  }, [notifications]);

  const handleToggleRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id 
          ? { ...notification, read: !notification.read }
          : notification
      )
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    );
    showToast('success', 'All notifications marked as read', 'You\'re all caught up!');
  };

  const handleClearAll = () => {
    setNotifications([]);
    setShowClearModal(false);
    showToast('success', 'All notifications cleared', 'Your notification list is now empty.');
  };

  const handleRefresh = () => {
    // In a real app, this would fetch new notifications from the server
    showToast('info', 'Notifications refreshed', 'Checking for new updates...');
  };

  const showToast = (type: ToastType, title: string, message?: string) => {
    const id = Date.now().toString();
    const newToast = { id, type, title, message };
    setToasts(prev => [...prev, newToast]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  const filteredNotifications = activeFilter === 'all' 
    ? notifications 
    : notifications.filter(notification => notification.type === activeFilter);

  return (
    <ErrorBoundary>
      <DashboardLayout 
        userName="Dr. Sarah Johnson"
        userType="professor"
        showSyncButton={false}
      >
        <div className="max-w-4xl mx-auto">
          {/* Page Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <div className="flex items-center gap-6 mb-6">
              <motion.div 
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="w-16 h-16 bg-gradient-to-br from-violet-500 to-violet-600 rounded-2xl flex items-center justify-center shadow-lg"
              >
                <Bell className="w-9 h-9 text-white" />
              </motion.div>
              <div className="flex-1">
                <motion.h1 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-textDark mb-2"
                >
                  Notifications
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-gray-600 dark:text-mutedDark text-lg lg:text-xl"
                >
                  Stay updated with your latest course and student activities
                </motion.p>
              </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                {notifications.length > 0 && (
                  <>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleMarkAllAsRead}
                      disabled={unreadCount === 0}
                      className={`
                        flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200
                        ${unreadCount > 0
                          ? 'bg-blue-600 hover:bg-blue-700 text-white'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                        }
                      `}
                    >
                      <CheckCheck className="w-4 h-4" />
                      Mark All as Read
                    </motion.button>
                    
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShowClearModal(true)}
                      className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium bg-red-600 hover:bg-red-700 text-white transition-all duration-200"
                    >
                      <Trash2 className="w-4 h-4" />
                      Clear All
                    </motion.button>
                  </>
                )}
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleRefresh}
                  className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium bg-gray-600 hover:bg-gray-700 text-white transition-all duration-200"
                >
                  <RefreshCw className="w-4 h-4" />
                  Refresh
                </motion.button>
            </div>
          </motion.div>

          {/* Filter Bar */}
          <FilterBar
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            unreadCount={unreadCount}
          />

          {/* Notifications Content */}
          {notifications.length === 0 ? (
            <EmptyState onRefresh={handleRefresh} />
          ) : (
            <NotificationsList
              notifications={filteredNotifications}
              activeFilter={activeFilter}
              onToggleRead={handleToggleRead}
            />
          )}
        </div>

        {/* Confirmation Modal */}
        <ConfirmationModal
          isOpen={showClearModal}
          onClose={() => setShowClearModal(false)}
          onConfirm={handleClearAll}
          title="Clear All Notifications"
          message="Are you sure you want to clear all notifications? This action cannot be undone."
          confirmText="Clear All"
          cancelText="Cancel"
          type="danger"
        />

        {/* Toast Container */}
        <ToastContainer toasts={toasts} onClose={removeToast} />
      </DashboardLayout>
    </ErrorBoundary>
  );
}
