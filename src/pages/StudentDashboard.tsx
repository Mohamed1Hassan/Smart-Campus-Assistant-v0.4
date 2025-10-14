import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Home, GraduationCap, Calendar, BookOpen, FileText, RefreshCw, AlertCircle, Loader2 } from 'lucide-react';
import DashboardLayout from '../components/common/DashboardLayout';
import StatCardStudent from '../components/student/StatCardStudent';
import SchedulePreview from '../components/student/SchedulePreview';
import AnnouncementsList from '../components/student/AnnouncementsList';
import SyncModalStudent from '../components/student/SyncModalStudent';
import ToastStudent from '../components/student/ToastStudent';
import { useAuth } from '../contexts/AuthContext';
import { useApi } from '../hooks/useApi';
import { useNotifications } from '../hooks/useNotifications';
import { useAttendance } from '../hooks/useAttendance';
import { apiClient } from '../services/api';

// Types for dashboard data
interface StudentStats {
  gpa: number;
  upcomingClasses: number;
  completedCourses: number;
  pendingAssignments: number;
  attendancePercentage: number;
  totalCredits: number;
  currentSemester: string;
}

interface ScheduleClass {
  id: string;
  courseName: string;
  courseCode: string;
  professor: string;
  time: string;
  location: string;
  type: 'lecture' | 'lab' | 'tutorial';
  duration: number;
}

interface Announcement {
  id: string;
  title: string;
  message: string;
  courseName: string;
  professorName: string;
  timestamp: Date;
  priority: 'low' | 'medium' | 'high';
  isRead: boolean;
}

export default function StudentDashboard() {
  const { user, isAuthenticated } = useAuth();
  const { notifications, stats: notificationStats } = useNotifications();
  const { stats: attendanceStats, courseAttendance } = useAttendance();
  
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [dashboardData, setDashboardData] = useState<{
    stats: StudentStats | null;
    todaySchedule: ScheduleClass[];
    announcements: Announcement[];
  }>({
    stats: null,
    todaySchedule: [],
    announcements: []
  });

  // Fetch student statistics
  const { execute: fetchStats, loading: statsLoading } = useApi(
    () => apiClient.get<StudentStats>('/api/users/student/stats'),
    {
      onSuccess: (response) => {
        console.log('Student stats fetched successfully:', response);
        // Handle the API response format: {success: true, data: {...}}
        const data = response.data || response;
        setDashboardData(prev => ({ ...prev, stats: data }));
      },
      onError: (error) => {
        console.error('Failed to fetch student stats:', error);
      }
    }
  );

  // Fetch today's schedule
  const { execute: fetchSchedule, loading: scheduleLoading } = useApi(
    () => apiClient.get<ScheduleClass[]>('/api/schedule/today'),
    {
      onSuccess: (response) => {
        console.log('Schedule fetched successfully:', response);
        // Handle the API response format: {success: true, data: [...]}
        const data = response.data || response;
        setDashboardData(prev => ({ ...prev, todaySchedule: data }));
      },
      onError: (error) => {
        console.error('Failed to fetch schedule:', error);
      }
    }
  );

  // Fetch announcements
  const { execute: fetchAnnouncements, loading: announcementsLoading } = useApi(
    () => apiClient.get<Announcement[]>('/api/notifications/announcements'),
    {
      onSuccess: (response) => {
        console.log('Announcements fetched successfully:', response);
        // Handle the API response format: {success: true, data: [...]}
        const data = response.data || response;
        setDashboardData(prev => ({ ...prev, announcements: data }));
      },
      onError: (error) => {
        console.error('Failed to fetch announcements:', error);
      }
    }
  );

  // Load dashboard data on mount
  useEffect(() => {
    console.log('Dashboard useEffect triggered:', { isAuthenticated, user: user?.id });
    if (isAuthenticated && user) {
      console.log('Starting to fetch dashboard data...');
      Promise.allSettled([
        fetchStats(),
        fetchSchedule(),
        fetchAnnouncements()
      ]).then(results => {
        console.log('Dashboard data fetch results:', results);
        results.forEach((result, index) => {
          if (result.status === 'rejected') {
            console.error(`API call ${index} failed:`, result.reason);
          }
        });
      });
    }
  }, [isAuthenticated, user, fetchStats, fetchSchedule, fetchAnnouncements]);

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

  const handleRefresh = async () => {
    try {
      await Promise.all([
        fetchStats(),
        fetchSchedule(),
        fetchAnnouncements()
      ]);
      showToastNotification('Dashboard refreshed successfully!');
    } catch (error) {
      showToastNotification('Failed to refresh dashboard data');
    }
  };

  // Loading state
  const isLoading = statsLoading || scheduleLoading || announcementsLoading;

  // Fallback data if API fails
  const fallbackStats: StudentStats = {
    gpa: 3.7,
    upcomingClasses: 2,
    completedCourses: 24,
    pendingAssignments: 3,
    attendancePercentage: 95,
    totalCredits: 72,
    currentSemester: 'Fall 2024'
  };

  const currentStats = dashboardData.stats || fallbackStats;

  // Show loading state only if we have no data at all and are still loading
  if (isLoading && !dashboardData.stats && !dashboardData.todaySchedule.length && !dashboardData.announcements.length) {
    return (
      <DashboardLayout 
        userName={user?.firstName || 'Student'}
        userType="student"
        showSyncButton={false}
      >
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-mutedDark">Loading dashboard...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout 
      userName={`${user?.firstName || 'Student'} ${user?.lastName || ''}`}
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
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-6">
            <motion.div 
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg"
            >
              <Home className="w-9 h-9 text-white" />
            </motion.div>
            <div className="flex-1">
              <motion.h1 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-textDark mb-2"
              >
                Dashboard
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="text-gray-600 dark:text-mutedDark text-lg lg:text-xl"
              >
                Welcome back, {user?.firstName || 'Student'}. Here's what's happening with your studies today
              </motion.p>
            </div>
          </div>
          
          {/* Refresh Button */}
          <motion.button
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            onClick={handleRefresh}
            disabled={isLoading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </motion.button>
        </div>
      </motion.div>

      {/* Error State */}
      {!dashboardData.stats && !isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm text-yellow-800 dark:text-yellow-200 font-medium">
              Using offline data. Some features may be limited.
            </p>
            <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
              Check your internet connection and try refreshing.
            </p>
          </div>
        </motion.div>
      )}

      {/* Section 1: Student Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
        <StatCardStudent
          title="GPA"
          value={currentStats.gpa}
          icon={GraduationCap}
          color="bg-blue-500"
          delay={0.1}
          subtitle="out of 4.0"
        />
        <StatCardStudent
          title="Upcoming Classes"
          value={currentStats.upcomingClasses}
          icon={Calendar}
          color="bg-green-500"
          delay={0.2}
          subtitle="today"
        />
        <StatCardStudent
          title="Completed Courses"
          value={currentStats.completedCourses}
          icon={BookOpen}
          color="bg-orange-500"
          delay={0.3}
          subtitle="total"
        />
        <StatCardStudent
          title="Pending Assignments"
          value={currentStats.pendingAssignments}
          icon={FileText}
          color="bg-purple-500"
          delay={0.4}
          subtitle="due soon"
        />
      </div>

      {/* Section 2 & 3: Schedule Preview and Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Schedule Preview - Takes 2 columns on large screens */}
        <div className="lg:col-span-2">
          <SchedulePreview 
            classes={dashboardData.todaySchedule} 
            loading={scheduleLoading}
          />
        </div>

        {/* Announcements - Takes 1 column on large screens */}
        <div>
          <AnnouncementsList 
            announcements={dashboardData.announcements} 
            loading={announcementsLoading}
          />
        </div>
      </div>

      {/* Floating Sync Button */}
      <motion.button
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        onClick={handleSyncClick}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 sm:px-6 sm:py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2 z-30"
      >
        <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5" />
        <span className="font-medium text-sm sm:text-base hidden sm:inline">Sync with Calendar</span>
        <span className="font-medium text-sm sm:hidden">Sync</span>
      </motion.button>

      {/* Sync Modal */}
      <SyncModalStudent isOpen={showSyncModal} onClose={handleSyncClose} />

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50">
          <ToastStudent
            message={toastMessage}
            type="success"
            onClose={() => setShowToast(false)}
          />
        </div>
      )}
    </DashboardLayout>
  );
}
