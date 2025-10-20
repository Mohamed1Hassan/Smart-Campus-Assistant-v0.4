import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, CheckCheck, Trash2, RefreshCw } from 'lucide-react';
import DashboardLayout from '../components/common/DashboardLayout';
import FilterBar, { FilterType } from '../components/student/notifications/FilterBar';
import NotificationsList from '../components/student/notifications/NotificationsList';
import EmptyState from '../components/student/notifications/EmptyState';
import ConfirmationModal from '../components/student/notifications/ConfirmationModal';
import { ToastContainer, ToastType } from '../components/student/notifications/Toast';
import { NotificationItem } from '../components/student/notifications/NotificationCard';
import ErrorBoundary from '../components/ErrorBoundary';
import { apiClient } from '../services/api';

// Mock notification data for students
const mockNotifications: NotificationItem[] = [
  {
    id: '1',
    type: 'grade',
    title: 'Grade Posted',
    description: 'Your AI Project - Final Report has been graded. Check your grade in the course.',
    timestamp: '5 minutes ago',
    read: false,
    professorName: 'Dr. Sarah Johnson',
    courseName: 'AI Project'
  },
  {
    id: '2',
    type: 'message',
    title: 'Message from Professor',
    description: 'Dr. Ahmed Hassan sent you a message about your Machine Learning assignment.',
    timestamp: '15 minutes ago',
    read: false,
    professorName: 'Dr. Ahmed Hassan',
    courseName: 'Machine Learning'
  },
  {
    id: '3',
    type: 'assignment',
    title: 'New Assignment Posted',
    description: 'Data Structures Project has been assigned. Due date: 2 days from now.',
    timestamp: '1 hour ago',
    read: true,
    professorName: 'Dr. Omar Ali',
    courseName: 'Data Structures'
  },
  {
    id: '4',
    type: 'schedule',
    title: 'Class Schedule Update',
    description: 'Operating Systems class moved from Room 205 to Room 301.',
    timestamp: '2 hours ago',
    read: false,
    professorName: 'Dr. Fatima Ahmed',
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
    type: 'grade',
    title: 'Quiz Grade Available',
    description: 'Database Systems Quiz #3 results are now available.',
    timestamp: '4 hours ago',
    read: true,
    professorName: 'Dr. Youssef Ibrahim',
    courseName: 'Database Systems'
  },
  {
    id: '7',
    type: 'message',
    title: 'Assignment Feedback',
    description: 'Dr. Nour Hassan provided feedback on your Software Engineering project.',
    timestamp: '6 hours ago',
    read: false,
    professorName: 'Dr. Nour Hassan',
    courseName: 'Software Engineering'
  },
  {
    id: '8',
    type: 'assignment',
    title: 'Assignment Deadline Extended',
    description: 'Machine Learning Project deadline extended by 2 days.',
    timestamp: '1 day ago',
    read: true,
    professorName: 'Dr. Ahmed Hassan',
    courseName: 'Machine Learning'
  },
  {
    id: '9',
    type: 'grade',
    title: 'Midterm Grade Posted',
    description: 'Linear Algebra Midterm results are now available.',
    timestamp: '2 days ago',
    read: false,
    professorName: 'Dr. Youssef Ibrahim',
    courseName: 'Linear Algebra'
  },
  {
    id: '10',
    type: 'message',
    title: 'Office Hours Reminder',
    description: 'Dr. Nour Hassan reminded you about your office hours appointment next week.',
    timestamp: '3 days ago',
    read: true,
    professorName: 'Dr. Nour Hassan',
    courseName: 'Data Structures'
  }
];

interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}

export default function StudentNotifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [showClearModal, setShowClearModal] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Load notifications from API with fallback to localStorage/mock
  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiClient.get('/api/notifications');
        if (res.success && Array.isArray(res.data?.notifications)) {
          setNotifications(res.data.notifications as NotificationItem[]);
          return;
        }
      } catch (e) {
        // Fallback to local storage or mock
      }

      const savedNotifications = localStorage.getItem('student-notifications');
      if (savedNotifications) {
        try {
          setNotifications(JSON.parse(savedNotifications));
          return;
        } catch (error) {
          console.error('Error loading notifications:', error);
        }
      }
      setNotifications(mockNotifications);
    };
    load();
  }, []);

  // Save notifications to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('student-notifications', JSON.stringify(notifications));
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

  const handleRefresh = async () => {
    showToast('info', 'Notifications refreshed', 'Checking for new updates...');
    try {
      const res = await apiClient.get('/api/notifications');
      if (res.success && Array.isArray(res.data?.notifications)) {
        setNotifications(res.data.notifications as NotificationItem[]);
      }
    } catch {
      // keep current notifications
    }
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
        userName="Ahmed Hassan"
        userType="student"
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
                className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg"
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
                  Stay updated with your latest alerts and course activities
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
