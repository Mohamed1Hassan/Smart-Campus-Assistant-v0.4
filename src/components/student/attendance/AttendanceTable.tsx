import { motion, AnimatePresence } from 'framer-motion';
import { Search, Calendar, Clock, User, BookOpen } from 'lucide-react';
import { useState } from 'react';
import { AttendanceRecord } from '../../../data/attendanceData';

interface AttendanceTableProps {
  records: AttendanceRecord[];
}

export default function AttendanceTable({ records }: AttendanceTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 8;

  const filteredRecords = records.filter(record =>
    record.course.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.instructor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredRecords.length / recordsPerPage);
  const startIndex = (currentPage - 1) * recordsPerPage;
  const paginatedRecords = filteredRecords.slice(startIndex, startIndex + recordsPerPage);

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'present':
        return {
          icon: '✅',
          label: 'Present',
          color: 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800'
        };
      case 'absent':
        return {
          icon: '❌',
          label: 'Absent',
          color: 'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800'
        };
      case 'late':
        return {
          icon: '🟡',
          label: 'Late',
          color: 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800'
        };
      default:
        return {
          icon: '❓',
          label: 'Unknown',
          color: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700'
        };
    }
  };

  const getTypeConfig = (type: string) => {
    switch (type) {
      case 'Lecture':
        return {
          icon: BookOpen,
          color: 'text-blue-600 dark:text-blue-400'
        };
      case 'Lab':
        return {
          icon: Clock,
          color: 'text-purple-600 dark:text-purple-400'
        };
      case 'Tutorial':
        return {
          icon: User,
          color: 'text-green-600 dark:text-green-400'
        };
      case 'Seminar':
        return {
          icon: Calendar,
          color: 'text-orange-600 dark:text-orange-400'
        };
      default:
        return {
          icon: BookOpen,
          color: 'text-gray-600 dark:text-gray-400'
        };
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="bg-white dark:bg-cardDark rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
    >
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800/50 dark:to-gray-700/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
              className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg"
            >
              <Calendar className="w-6 h-6 text-white" />
            </motion.div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-textDark">Attendance Records</h3>
              <p className="text-sm text-gray-600 dark:text-mutedDark font-medium">
                {filteredRecords.length} record{filteredRecords.length !== 1 ? 's' : ''} found
              </p>
            </div>
          </div>
          
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder="Search records..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white dark:bg-cardDark border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-700 dark:text-textDark placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            />
          </div>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/30">
              <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 dark:text-mutedDark uppercase tracking-wide">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Course
                </div>
              </th>
              <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 dark:text-mutedDark uppercase tracking-wide">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Date
                </div>
              </th>
              <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 dark:text-mutedDark uppercase tracking-wide">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Time
                </div>
              </th>
              <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 dark:text-mutedDark uppercase tracking-wide">Status</th>
              <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 dark:text-mutedDark uppercase tracking-wide">Type</th>
              <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700 dark:text-mutedDark uppercase tracking-wide">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Instructor
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {paginatedRecords.map((record, index) => {
                const statusConfig = getStatusConfig(record.status);
                const typeConfig = getTypeConfig(record.type);
                const TypeIcon = typeConfig.icon;
                
                return (
                  <motion.tr
                    key={record.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ 
                      scale: 1.01,
                      transition: { duration: 0.2 }
                    }}
                    className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all duration-200"
                  >
                    <td className="py-4 px-6">
                      <span className="text-sm font-semibold text-gray-900 dark:text-textDark">
                        {record.course}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-sm text-gray-600 dark:text-mutedDark">
                        {record.date}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-sm text-gray-600 dark:text-mutedDark">
                        {record.time}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <motion.span 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: index * 0.05 + 0.2 }}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${statusConfig.color}`}
                      >
                        <span className="text-sm">{statusConfig.icon}</span>
                        {statusConfig.label}
                      </motion.span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <TypeIcon className={`w-4 h-4 ${typeConfig.color}`} />
                        <span className="text-sm text-gray-600 dark:text-mutedDark">
                          {record.type}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-sm text-gray-600 dark:text-mutedDark">
                        {record.instructor}
                      </span>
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
          {paginatedRecords.map((record, index) => {
            const statusConfig = getStatusConfig(record.status);
            const typeConfig = getTypeConfig(record.type);
            const TypeIcon = typeConfig.icon;
            
            return (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ 
                  scale: 1.02,
                  transition: { duration: 0.2 }
                }}
                className="p-6 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all duration-200"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h4 className="text-lg font-bold text-gray-900 dark:text-textDark mb-1">
                      {record.course}
                    </h4>
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                      <span className="text-sm text-gray-600 dark:text-mutedDark">
                        {record.date}
                      </span>
                    </div>
                  </div>
                  <motion.span 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: index * 0.05 + 0.2 }}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${statusConfig.color}`}
                  >
                    <span className="text-sm">{statusConfig.icon}</span>
                    {statusConfig.label}
                  </motion.span>
                </div>
                
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                    <span className="text-gray-600 dark:text-mutedDark">{record.time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <TypeIcon className={`w-4 h-4 ${typeConfig.color}`} />
                    <span className="text-gray-600 dark:text-mutedDark">{record.type}</span>
                  </div>
                  <div className="flex items-center gap-2 col-span-2">
                    <User className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                    <span className="text-gray-600 dark:text-mutedDark">{record.instructor}</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600 dark:text-mutedDark">
              Showing {startIndex + 1} to {Math.min(startIndex + recordsPerPage, filteredRecords.length)} of {filteredRecords.length} records
            </p>
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 text-sm font-medium text-gray-600 dark:text-mutedDark bg-white dark:bg-cardDark border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                Previous
              </motion.button>
              <span className="px-3 py-1.5 text-sm font-medium text-gray-900 dark:text-textDark">
                {currentPage} of {totalPages}
              </span>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 text-sm font-medium text-gray-600 dark:text-mutedDark bg-white dark:bg-cardDark border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                Next
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
