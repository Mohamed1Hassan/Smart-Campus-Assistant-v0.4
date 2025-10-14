import { motion } from 'framer-motion';
import { Bell, GraduationCap, MessageSquare, AlertTriangle, FileText } from 'lucide-react';

export type FilterType = 'all' | 'submission' | 'message' | 'system' | 'assignment';

interface FilterBarProps {
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  unreadCount: number;
}

const filterOptions = [
  { 
    key: 'all' as FilterType, 
    label: 'All', 
    icon: Bell,
    count: null // Will be calculated
  },
  { 
    key: 'submission' as FilterType, 
    label: 'Submissions', 
    icon: GraduationCap,
    count: null
  },
  { 
    key: 'message' as FilterType, 
    label: 'Messages', 
    icon: MessageSquare,
    count: null
  },
  { 
    key: 'system' as FilterType, 
    label: 'Alerts', 
    icon: AlertTriangle,
    count: null
  },
  { 
    key: 'assignment' as FilterType, 
    label: 'Assignments', 
    icon: FileText,
    count: null
  }
];

export default function FilterBar({ activeFilter, onFilterChange, unreadCount }: FilterBarProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="bg-white dark:bg-cardDark rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 mb-6"
    >
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {filterOptions.map((option) => {
          const Icon = option.icon;
          const isActive = activeFilter === option.key;
          
          return (
            <motion.button
              key={option.key}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onFilterChange(option.key)}
              className={`
                flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                ${isActive
                  ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-700'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-100 border border-transparent'
                }
              `}
            >
              <Icon className="w-4 h-4" />
              <span>{option.label}</span>
              {option.key === 'all' && unreadCount > 0 && (
                <span className="bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full min-w-[20px] text-center">
                  {unreadCount}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
