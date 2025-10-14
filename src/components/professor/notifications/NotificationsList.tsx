import { motion, AnimatePresence } from 'framer-motion';
import NotificationCard, { NotificationItem } from './NotificationCard';
import { FilterType } from './FilterBar';

interface NotificationsListProps {
  notifications: NotificationItem[];
  activeFilter: FilterType;
  onToggleRead: (id: string) => void;
}

export default function NotificationsList({ notifications, activeFilter, onToggleRead }: NotificationsListProps) {
  // Filter notifications based on active filter
  const filteredNotifications = activeFilter === 'all' 
    ? notifications 
    : notifications.filter(notification => notification.type === activeFilter);

  if (filteredNotifications.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center py-12"
      >
        <div className="text-gray-400 dark:text-gray-500 mb-4">
          <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-5 5v-5zM9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-600 dark:text-gray-400 mb-2">
          No notifications found
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-500">
          {activeFilter === 'all' 
            ? "You're all caught up! 🎉" 
            : `No ${activeFilter} notifications at the moment.`
          }
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="space-y-4"
    >
      <AnimatePresence mode="popLayout">
        {filteredNotifications.map((notification, index) => (
          <motion.div
            key={notification.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
          >
            <NotificationCard
              notification={notification}
              onToggleRead={onToggleRead}
              index={index}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
