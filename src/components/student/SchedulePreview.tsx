import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, CheckCircle, Play, AlertCircle } from 'lucide-react';

interface ClassItem {
  id: string;
  course: string;
  time: string;
  room: string;
  status: 'upcoming' | 'ongoing' | 'completed';
}

interface SchedulePreviewProps {
  classes: ClassItem[];
}

const statusConfig = {
  upcoming: {
    icon: Clock,
    color: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    label: 'Upcoming'
  },
  ongoing: {
    icon: Play,
    color: 'text-green-600 dark:text-green-400',
    bgColor: 'bg-green-50 dark:bg-green-900/20',
    label: 'Ongoing'
  },
  completed: {
    icon: CheckCircle,
    color: 'text-gray-600 dark:text-gray-400',
    bgColor: 'bg-gray-50 dark:bg-gray-800/50',
    label: 'Completed'
  }
};

export default function SchedulePreview({ classes }: SchedulePreviewProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="bg-white dark:bg-cardDark rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden"
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-textDark">Today's Schedule</h3>
            <p className="text-sm text-gray-600 dark:text-mutedDark">Next 3 upcoming classes</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              <th className="text-left py-3 px-6 text-sm font-medium text-gray-500 dark:text-mutedDark">
                Course
              </th>
              <th className="text-left py-3 px-6 text-sm font-medium text-gray-500 dark:text-mutedDark">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Time
                </div>
              </th>
              <th className="text-left py-3 px-6 text-sm font-medium text-gray-500 dark:text-mutedDark">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Room
                </div>
              </th>
              <th className="text-left py-3 px-6 text-sm font-medium text-gray-500 dark:text-mutedDark">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {classes.map((classItem, index) => {
              const statusInfo = statusConfig[classItem.status];
              const StatusIcon = statusInfo.icon;
              
              return (
                <motion.tr
                  key={classItem.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <td className="py-4 px-6">
                    <span className="text-sm font-medium text-gray-900 dark:text-textDark">
                      {classItem.course}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm text-gray-600 dark:text-mutedDark">
                      {classItem.time}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm text-gray-600 dark:text-mutedDark">
                      {classItem.room}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusInfo.bgColor} ${statusInfo.color}`}>
                      <StatusIcon className="w-3 h-3" />
                      {statusInfo.label}
                    </span>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600 dark:text-mutedDark">
            {classes.length} class{classes.length !== 1 ? 'es' : ''} scheduled
          </span>
          <button 
            onClick={() => {
              // Navigate to full schedule page
              window.location.href = '/schedule';
            }}
            className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium transition-colors"
          >
            View Full Schedule
          </button>
        </div>
      </div>
    </motion.div>
  );
}
