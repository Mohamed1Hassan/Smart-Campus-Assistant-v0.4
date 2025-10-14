import { motion } from 'framer-motion';
import { 
  GraduationCap, 
  FileText, 
  Calendar, 
  AlertTriangle, 
  MessageSquare,
  Clock
} from 'lucide-react';

export interface NotificationItem {
  id: string;
  type: 'assignment' | 'grade' | 'schedule' | 'system' | 'message';
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  professorName?: string;
  courseName?: string;
}

interface NotificationCardProps {
  notification: NotificationItem;
  onToggleRead: (id: string) => void;
  index: number;
}

const notificationConfig = {
  assignment: {
    icon: FileText,
    color: 'text-yellow-600 dark:text-yellow-400',
    bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
    borderColor: 'border-l-yellow-500'
  },
  grade: {
    icon: GraduationCap,
    color: 'text-green-600 dark:text-green-400',
    bgColor: 'bg-green-50 dark:bg-green-900/20',
    borderColor: 'border-l-green-500'
  },
  schedule: {
    icon: Calendar,
    color: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    borderColor: 'border-l-blue-500'
  },
  system: {
    icon: AlertTriangle,
    color: 'text-red-600 dark:text-red-400',
    bgColor: 'bg-red-50 dark:bg-red-900/20',
    borderColor: 'border-l-red-500'
  },
  message: {
    icon: MessageSquare,
    color: 'text-purple-600 dark:text-purple-400',
    bgColor: 'bg-purple-50 dark:bg-purple-900/20',
    borderColor: 'border-l-purple-500'
  }
};

export default function NotificationCard({ notification, onToggleRead, index }: NotificationCardProps) {
  const config = notificationConfig[notification.type];
  const Icon = config.icon;

  const handleClick = () => {
    onToggleRead(notification.id);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className={`
        bg-white dark:bg-cardDark rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 
        p-3 sm:p-4 cursor-pointer transition-all duration-200 hover:shadow-md
        ${!notification.read ? `border-l-4 ${config.borderColor}` : ''}
      `}
      onClick={handleClick}
    >
      <div className="flex items-start gap-3 sm:gap-4">
        {/* Icon */}
        <div className={`p-2 sm:p-2.5 rounded-lg ${config.bgColor} ${config.color} flex-shrink-0`}>
          <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <h4 className={`font-semibold text-sm mb-1 ${
                notification.read 
                  ? 'text-gray-600 dark:text-gray-400' 
                  : 'text-gray-900 dark:text-textDark'
              }`}>
                {notification.title}
              </h4>
              <p className={`text-sm mb-2 ${
                notification.read 
                  ? 'text-gray-500 dark:text-gray-500' 
                  : 'text-gray-700 dark:text-mutedDark'
              }`}>
                {notification.description}
              </p>
              
              {/* Professor and Course info if available */}
              {(notification.professorName || notification.courseName) && (
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-2">
                  {notification.professorName && (
                    <span className="font-medium">{notification.professorName}</span>
                  )}
                  {notification.professorName && notification.courseName && (
                    <span>•</span>
                  )}
                  {notification.courseName && (
                    <span>{notification.courseName}</span>
                  )}
                </div>
              )}
            </div>

            {/* Unread indicator */}
            {!notification.read && (
              <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1"></div>
            )}
          </div>

          {/* Timestamp */}
          <div className="flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500">
            <Clock className="w-3 h-3" />
            <span>{notification.timestamp}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
