import { motion } from 'framer-motion';
import { Calendar, Clock, BookOpen, CheckCircle } from 'lucide-react';
import { ScheduleClass } from '../../../data/scheduleData';

interface ScheduleStatsProps {
  classes: ScheduleClass[];
  currentDay: string;
}

export default function ScheduleStats({ classes, currentDay }: ScheduleStatsProps) {
  const stats = {
    totalClasses: classes.length,
    todayClasses: classes.filter(c => c.day === currentDay).length,
    upcomingClasses: classes.filter(c => c.status === 'upcoming').length,
    completedClasses: classes.filter(c => c.status === 'completed').length
  };

  const statItems = [
    {
      label: 'Total Classes',
      value: stats.totalClasses,
      icon: BookOpen,
      color: 'bg-blue-500',
      delay: 0.1
    },
    {
      label: 'Today\'s Classes',
      value: stats.todayClasses,
      icon: Calendar,
      color: 'bg-green-500',
      delay: 0.2
    },
    {
      label: 'Upcoming',
      value: stats.upcomingClasses,
      icon: Clock,
      color: 'bg-orange-500',
      delay: 0.3
    },
    {
      label: 'Completed',
      value: stats.completedClasses,
      icon: CheckCircle,
      color: 'bg-purple-500',
      delay: 0.4
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
    >
      {statItems.map((item) => {
        const Icon = item.icon;
        return (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: item.delay }}
            whileHover={{ 
              scale: 1.02,
              transition: { duration: 0.2 }
            }}
            className="bg-white dark:bg-cardDark rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 hover:shadow-md transition-all duration-200 cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="text-xs font-medium text-gray-600 dark:text-mutedDark mb-1">{item.label}</h3>
                <div className="flex items-end gap-1">
                  <span className="text-2xl font-bold text-gray-900 dark:text-textDark">{item.value}</span>
                </div>
              </div>
              <div className={`p-2 rounded-lg ${item.color}`}>
                <Icon className="w-4 h-4 text-white" />
              </div>
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}

