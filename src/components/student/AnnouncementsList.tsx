import { motion } from 'framer-motion';
import { Megaphone, Building, Lightbulb, BookOpen, Calendar, AlertTriangle } from 'lucide-react';

interface Announcement {
  id: string;
  icon: 'megaphone' | 'building' | 'lightbulb' | 'book' | 'calendar' | 'alert';
  title: string;
  message: string;
  timestamp: string;
  type: 'info' | 'warning' | 'success';
}

interface AnnouncementsListProps {
  announcements: Announcement[];
}

const iconMap = {
  megaphone: Megaphone,
  building: Building,
  lightbulb: Lightbulb,
  book: BookOpen,
  calendar: Calendar,
  alert: AlertTriangle
};

const typeConfig = {
  info: {
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    iconColor: 'text-blue-600 dark:text-blue-400',
    borderColor: 'border-blue-200 dark:border-blue-800'
  },
  warning: {
    bgColor: 'bg-orange-50 dark:bg-orange-900/20',
    iconColor: 'text-orange-600 dark:text-orange-400',
    borderColor: 'border-orange-200 dark:border-orange-800'
  },
  success: {
    bgColor: 'bg-green-50 dark:bg-green-900/20',
    iconColor: 'text-green-600 dark:text-green-400',
    borderColor: 'border-green-200 dark:border-green-800'
  }
};

export default function AnnouncementsList({ announcements }: AnnouncementsListProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="bg-white dark:bg-cardDark rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden"
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Megaphone className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-textDark">University News</h3>
            <p className="text-sm text-gray-600 dark:text-mutedDark">Latest announcements and updates</p>
          </div>
        </div>
      </div>

      {/* Announcements */}
      <div className="max-h-96 overflow-y-auto">
        {announcements.map((announcement, index) => {
          const IconComponent = iconMap[announcement.icon];
          const typeInfo = typeConfig[announcement.type];
          
          return (
            <motion.div
              key={announcement.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              className={`p-6 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors cursor-pointer ${typeInfo.bgColor}`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${typeInfo.bgColor} ${typeInfo.borderColor} border`}>
                  <IconComponent className={`w-5 h-5 ${typeInfo.iconColor}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-textDark mb-1">
                    {announcement.title}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-mutedDark mb-2 leading-relaxed">
                    {announcement.message}
                  </p>
                  <span className="text-xs text-gray-500 dark:text-mutedDark">
                    {announcement.timestamp}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600 dark:text-mutedDark">
            {announcements.length} announcement{announcements.length !== 1 ? 's' : ''}
          </span>
          <button 
            onClick={() => {
              // Navigate to notifications page
              window.location.href = '/notifications';
            }}
            className="text-sm text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-medium transition-colors"
          >
            View All News
          </button>
        </div>
      </div>
    </motion.div>
  );
}
