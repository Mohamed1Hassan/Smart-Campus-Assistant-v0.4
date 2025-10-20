import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { UserCheck, RefreshCw } from 'lucide-react';
import DashboardLayout from '../components/common/DashboardLayout';
import AttendanceStats from '../components/student/attendance/AttendanceStats';
import AttendanceChart from '../components/student/attendance/AttendanceChart';
import AttendanceTable from '../components/student/attendance/AttendanceTable';
import AttendanceAlerts from '../components/student/attendance/AttendanceAlerts';
import SyncModal from '../components/student/attendance/SyncModal';
import { 
  attendanceRecords, 
  calculateAttendanceStats, 
  getAttendanceAlerts 
} from '../data/attendanceData';
import { apiClient } from '../services/api';

export default function Attendance() {
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [stats, setStats] = useState(calculateAttendanceStats());
  const [alerts, setAlerts] = useState(getAttendanceAlerts());

  useEffect(() => {
    // Try to fetch real attendance data; fallback to local mock on error
    const load = async () => {
      try {
        const res = await apiClient.get('/api/attendance');
        if (res.success && res.data) {
          // In a real app, map res.data to the required structures
          setStats(calculateAttendanceStats());
          setAlerts(getAttendanceAlerts());
        } else {
          setStats(calculateAttendanceStats());
          setAlerts(getAttendanceAlerts());
        }
      } catch {
        setStats(calculateAttendanceStats());
        setAlerts(getAttendanceAlerts());
      }
    };
    load();
  }, []);

  const handleSyncClick = () => {
    setShowSyncModal(true);
    // Auto close after 3 seconds
    setTimeout(() => {
      setShowSyncModal(false);
    }, 3000);
  };

  const handleSyncClose = () => {
    setShowSyncModal(false);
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
            className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg"
          >
            <UserCheck className="w-9 h-9 text-white" />
          </motion.div>
          <div className="flex-1">
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-textDark mb-2"
            >
              Attendance
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="text-gray-600 dark:text-mutedDark text-lg lg:text-xl"
            >
              Track your class attendance and performance
            </motion.p>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <AttendanceStats stats={stats} />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
        {/* Left Column - Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="xl:col-span-2"
        >
          <AttendanceChart />
        </motion.div>

        {/* Right Column - Alerts */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="xl:col-span-1"
        >
          <AttendanceAlerts alerts={alerts} />
        </motion.div>
      </div>

      {/* Attendance Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <AttendanceTable records={attendanceRecords} />
      </motion.div>

      {/* Floating Sync Button */}
      <motion.button
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleSyncClick}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white px-4 py-3 sm:px-6 sm:py-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2 z-30 backdrop-blur-sm"
      >
        <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5" />
        <span className="font-semibold text-sm sm:text-base hidden sm:inline">Sync with Calendar</span>
        <span className="font-semibold text-sm sm:hidden">Sync</span>
      </motion.button>

      {/* Sync Modal */}
      <SyncModal isOpen={showSyncModal} onClose={handleSyncClose} />
    </DashboardLayout>
  );
}