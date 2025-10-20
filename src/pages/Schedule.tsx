import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Calendar, RefreshCw } from 'lucide-react';
import DashboardLayout from '../components/common/DashboardLayout';
import FilterBar from '../components/student/schedule/FilterBar';
import ScheduleTable from '../components/student/schedule/ScheduleTable';
import ScheduleStats from '../components/student/schedule/ScheduleStats';
import SyncModalSchedule from '../components/student/schedule/SyncModalSchedule';
import ToastSchedule from '../components/student/schedule/ToastSchedule';
import { 
  weeklySchedule, 
  getCurrentDay, 
  FilterOptions,
  loadScheduleFilters, 
  saveScheduleFilters 
} from '../data/scheduleDataNew';
import { apiClient } from '../services/api';
import { parseHHMM, formatTo12h, durationLabel, isValidRange, computeStatus } from '../utils/time';

export default function Schedule() {
  const [filters, setFilters] = useState<FilterOptions>(loadScheduleFilters());
  const [searchTerm, setSearchTerm] = useState('');
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [currentDay, setCurrentDay] = useState<string>('');
  const [classes, setClasses] = useState(weeklySchedule);

  useEffect(() => {
    setCurrentDay(getCurrentDay());
  }, []);

  // Load schedule from API with fallback
  useEffect(() => {
    const load = async () => {
      try {
        let res = await apiClient.get('/api/schedule/user');
        if (!res.success) {
          res = await apiClient.get('/api/schedule');
        }
        if (res.success && Array.isArray(res.data)) {
          const mapped = res.data
            .filter((item: any) => isValidRange(item.startTime, item.endTime))
            .map((item: any) => {
              const dayNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
              const start = parseHHMM(item.startTime)!;
              const end = parseHHMM(item.endTime)!;
              return {
                id: String(item.id ?? `${item.courseCode}-${item.dayOfWeek}-${item.startTime}`),
                course: `${item.courseName} (${item.courseCode})`,
                day: dayNames[item.dayOfWeek],
                time: `${formatTo12h(start)} - ${formatTo12h(end)}`,
                room: item.room,
                instructor: `Dr. ${item.professorFirstName} ${item.professorLastName}`,
                status: computeStatus(item.dayOfWeek, item.startTime, item.endTime),
                duration: durationLabel(start, end)
              };
            });
          setClasses(mapped);
          return;
        }
        throw new Error('Invalid schedule payload');
      } catch (e) {
        // Fallback to mock data silently
        setClasses(weeklySchedule);
      }
    };
    load();
  }, []);

  // Save filters to localStorage whenever they change
  useEffect(() => {
    saveScheduleFilters(filters);
  }, [filters]);

  // Filter and search classes
  const filteredClasses = useMemo(() => {
    let filtered = classes;

    // Filter by day
    if (filters.day !== 'All Days') {
      filtered = filtered.filter(classItem => classItem.day === filters.day);
    }

    // Filter by status
    if (filters.status !== 'All Status') {
      filtered = filtered.filter(classItem => classItem.status === filters.status.toLowerCase());
    }

    // Search by course name or instructor
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(classItem => 
        classItem.course.toLowerCase().includes(searchLower) ||
        classItem.instructor.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  }, [classes, filters, searchTerm]);

  const handleFilterChange = (newFilters: FilterOptions) => {
    setFilters(newFilters);
  };

  const handleSearchChange = (term: string) => {
    setSearchTerm(term);
  };

  const handleClearSearch = () => {
    setSearchTerm('');
  };

  const handleSyncClick = () => {
    setShowSyncModal(true);
    // Auto close after 2 seconds
    setTimeout(() => {
      setShowSyncModal(false);
    }, 2000);
  };

  const handleSyncClose = () => {
    setShowSyncModal(false);
  };

  const showToastNotification = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  return (
    <DashboardLayout 
      userName="Ahmed Hassan"
      userType="student"
      showSyncButton={false}
    >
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
            className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg"
          >
            <Calendar className="w-9 h-9 text-white" />
          </motion.div>
          <div className="flex-1">
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-textDark mb-2"
            >
              My Class Schedule
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="text-gray-600 dark:text-mutedDark text-lg lg:text-xl"
            >
              Stay organized and never miss a class
            </motion.p>
          </div>
        </div>
      </motion.div>

      {/* Schedule Statistics */}
      <ScheduleStats 
        classes={filteredClasses} 
        currentDay={currentDay}
      />

      {/* Filter Bar */}
      <FilterBar
        filters={filters}
        searchTerm={searchTerm}
        onFilterChange={handleFilterChange}
        onSearchChange={handleSearchChange}
        onClearSearch={handleClearSearch}
      />

      {/* Schedule Table */}
      <ScheduleTable 
        classes={filteredClasses} 
        currentDay={currentDay}
      />

      {/* Floating Sync Button */}
      <motion.button
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleSyncClick}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-3 sm:px-6 sm:py-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2 z-30 backdrop-blur-sm"
      >
        <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5" />
        <span className="font-semibold text-sm sm:text-base hidden sm:inline">Sync with Calendar</span>
        <span className="font-semibold text-sm sm:hidden">Sync</span>
      </motion.button>

      {/* Sync Modal */}
      <SyncModalSchedule isOpen={showSyncModal} onClose={handleSyncClose} />

      {/* Toast Notification */}
      {showToast && (
        <motion.div 
          initial={{ opacity: 0, y: -50, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -50, scale: 0.8 }}
          className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50"
        >
          <ToastSchedule
            message={toastMessage}
            type="success"
            onClose={() => setShowToast(false)}
          />
        </motion.div>
      )}
    </DashboardLayout>
  );
}