import { motion, AnimatePresence } from 'framer-motion';
import { Clock, MapPin, User, CheckCircle, Play, AlertCircle, Calendar, BookOpen } from 'lucide-react';
import { ScheduleClass } from '../../../data/scheduleData';

interface ScheduleTableProps {
  classes: ScheduleClass[];
  currentDay: string;
}

const statusConfig = {
  upcoming: {
    icon: AlertCircle,
    color: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    borderColor: 'border-blue-200 dark:border-blue-800',
    label: 'Upcoming'
  },
  ongoing: {
    icon: Play,
    color: 'text-green-600 dark:text-green-400',
    bgColor: 'bg-green-50 dark:bg-green-900/20',
    borderColor: 'border-green-200 dark:border-green-800',
    label: 'Ongoing'
  },
  completed: {
    icon: CheckCircle,
    color: 'text-gray-600 dark:text-gray-400',
    bgColor: 'bg-gray-50 dark:bg-gray-800/50',
    borderColor: 'border-gray-200 dark:border-gray-700',
    label: 'Completed'
  }
};

const dayColors = {
  Sunday: 'bg-purple-50 dark:bg-purple-900/10 border-purple-200 dark:border-purple-800',
  Monday: 'bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800',
  Tuesday: 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800',
  Wednesday: 'bg-orange-50 dark:bg-orange-900/10 border-orange-200 dark:border-orange-800',
  Thursday: 'bg-pink-50 dark:bg-pink-900/10 border-pink-200 dark:border-pink-800'
};

const dayIcons = {
  Sunday: '🌅',
  Monday: '📅',
  Tuesday: '📚',
  Wednesday: '🎯',
  Thursday: '🚀'
};

export default function ScheduleTable({ classes, currentDay }: ScheduleTableProps) {
  if (classes.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="bg-white dark:bg-cardDark rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-12 text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <BookOpen className="w-10 h-10 text-gray-400 dark:text-gray-500" />
        </motion.div>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-textDark mb-3">No classes found</h3>
        <p className="text-gray-600 dark:text-mutedDark text-lg">Try adjusting your filters or search terms to find your classes</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="bg-white dark:bg-cardDark rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden"
    >
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800/50 dark:to-gray-700/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
              className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg"
            >
              <Calendar className="w-6 h-6 text-white" />
            </motion.div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-textDark">Weekly Schedule</h3>
              <p className="text-sm text-gray-600 dark:text-mutedDark font-medium">
                {classes.length} class{classes.length !== 1 ? 'es' : ''} scheduled this week
              </p>
            </div>
          </div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="hidden sm:flex items-center gap-2 text-sm text-gray-500 dark:text-mutedDark"
          >
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Live updates</span>
          </motion.div>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/30">
              <th className="text-left py-5 px-6 text-sm font-semibold text-gray-700 dark:text-mutedDark uppercase tracking-wide">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Course
                </div>
              </th>
              <th className="text-left py-5 px-6 text-sm font-semibold text-gray-700 dark:text-mutedDark uppercase tracking-wide">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Day
                </div>
              </th>
              <th className="text-left py-5 px-6 text-sm font-semibold text-gray-700 dark:text-mutedDark uppercase tracking-wide">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Time
                </div>
              </th>
              <th className="text-left py-5 px-6 text-sm font-semibold text-gray-700 dark:text-mutedDark uppercase tracking-wide">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Room
                </div>
              </th>
              <th className="text-left py-5 px-6 text-sm font-semibold text-gray-700 dark:text-mutedDark uppercase tracking-wide">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Instructor
                </div>
              </th>
              <th className="text-left py-5 px-6 text-sm font-semibold text-gray-700 dark:text-mutedDark uppercase tracking-wide">Status</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {classes.map((classItem, index) => {
                const statusInfo = statusConfig[classItem.status];
                const StatusIcon = statusInfo.icon;
                const isCurrentDay = classItem.day === currentDay;
                const dayColorClass = dayColors[classItem.day as keyof typeof dayColors] || '';
                const dayIcon = dayIcons[classItem.day as keyof typeof dayIcons] || '📅';
                
                return (
                  <motion.tr
                    key={classItem.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ 
                      scale: 1.01,
                      transition: { duration: 0.2 }
                    }}
                    className={`border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all duration-200 ${
                      isCurrentDay ? 'bg-blue-50/50 dark:bg-blue-900/10 border-l-4 border-l-blue-500' : ''
                    }`}
                  >
                    <td className="py-5 px-6">
                      <div className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded-full ${dayColorClass.split(' ')[0]} border-2 flex items-center justify-center text-xs`}>
                          {dayIcon}
                        </div>
                        <span 
                          className="text-sm font-semibold text-gray-900 dark:text-textDark cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                          onClick={() => {
                            // Navigate to course details or show more info
                            console.log(`Clicked on course: ${classItem.course}`);
                          }}
                        >
                          {classItem.course}
                        </span>
                      </div>
                    </td>
                    <td className="py-5 px-6">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-semibold ${
                          isCurrentDay ? 'text-blue-600 dark:text-blue-400' : 'text-gray-900 dark:text-textDark'
                        }`}>
                          {classItem.day}
                        </span>
                        {isCurrentDay && (
                          <motion.span 
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300"
                          >
                            Today
                          </motion.span>
                        )}
                      </div>
                    </td>
                    <td className="py-5 px-6">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                        <span className="text-sm font-medium text-gray-700 dark:text-mutedDark">
                          {classItem.time}
                        </span>
                      </div>
                    </td>
                    <td className="py-5 px-6">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                        <span className="text-sm font-medium text-gray-700 dark:text-mutedDark">
                          {classItem.room}
                        </span>
                      </div>
                    </td>
                    <td className="py-5 px-6">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                        <span className="text-sm font-medium text-gray-700 dark:text-mutedDark">
                          {classItem.instructor}
                        </span>
                      </div>
                    </td>
                    <td className="py-5 px-6">
                      <motion.span 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: index * 0.05 + 0.2 }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${statusInfo.bgColor} ${statusInfo.color} ${statusInfo.borderColor} border shadow-sm`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        {statusInfo.label}
                      </motion.span>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* Mobile/Tablet Cards */}
      <div className="lg:hidden">
        <AnimatePresence>
          {classes.map((classItem, index) => {
            const statusInfo = statusConfig[classItem.status];
            const StatusIcon = statusInfo.icon;
            const isCurrentDay = classItem.day === currentDay;
            const dayColorClass = dayColors[classItem.day as keyof typeof dayColors] || '';
            const dayIcon = dayIcons[classItem.day as keyof typeof dayIcons] || '📅';
            
            return (
              <motion.div
                key={classItem.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ 
                  scale: 1.02,
                  transition: { duration: 0.2 }
                }}
                className={`p-6 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all duration-200 ${
                  isCurrentDay ? 'bg-blue-50/50 dark:bg-blue-900/10 border-l-4 border-l-blue-500' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3 flex-1">
                    <div className={`w-6 h-6 rounded-full ${dayColorClass.split(' ')[0]} border-2 flex items-center justify-center text-xs`}>
                      {dayIcon}
                    </div>
                    <div className="flex-1">
                      <h4 
                        className="text-lg font-bold text-gray-900 dark:text-textDark cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors mb-1"
                        onClick={() => {
                          // Navigate to course details or show more info
                          console.log(`Clicked on course: ${classItem.course}`);
                        }}
                      >
                        {classItem.course}
                      </h4>
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-semibold ${
                          isCurrentDay ? 'text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-mutedDark'
                        }`}>
                          {classItem.day}
                        </span>
                        {isCurrentDay && (
                          <motion.span 
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300"
                          >
                            Today
                          </motion.span>
                        )}
                      </div>
                    </div>
                  </div>
                  <motion.span 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: index * 0.05 + 0.2 }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${statusInfo.bgColor} ${statusInfo.color} ${statusInfo.borderColor} border shadow-sm`}
                  >
                    <StatusIcon className="w-3 h-3" />
                    {statusInfo.label}
                  </motion.span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                    <Clock className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                    <div>
                      <span className="text-xs text-gray-500 dark:text-mutedDark block">Time</span>
                      <span className="font-semibold text-gray-700 dark:text-mutedDark">{classItem.time}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                    <MapPin className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                    <div>
                      <span className="text-xs text-gray-500 dark:text-mutedDark block">Room</span>
                      <span className="font-semibold text-gray-700 dark:text-mutedDark">{classItem.room}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg sm:col-span-2">
                    <User className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                    <div>
                      <span className="text-xs text-gray-500 dark:text-mutedDark block">Instructor</span>
                      <span className="font-semibold text-gray-700 dark:text-mutedDark">{classItem.instructor}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
