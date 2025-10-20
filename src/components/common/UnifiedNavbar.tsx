import { motion } from 'framer-motion';
import { Search, LogOut, Calendar, BookOpen, Home, CalendarCheck, Bot, Bell, UserCheck, User, Menu } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import DarkModeToggle from '../DarkModeToggle';
import NotificationBell from '../NotificationBell';
import ConfirmModal from '../ConfirmModal';
import Toast from '../Toast';
import HamburgerMenu from '../HamburgerMenu';
import { notificationsData } from '../../data/notificationsData';
import { useLogout } from '../../hooks/useLogout';
import { useResponsive } from '../../utils/responsive';

interface UnifiedNavbarProps {
  userName?: string;
  userAvatar?: string;
  userType?: 'student' | 'professor';
  onMenuToggle?: () => void;
  isMenuOpen?: boolean;
}

const studentNavItems = [
  { icon: Home, label: 'Dashboard', path: '/student-dashboard' },
  { icon: Calendar, label: 'Schedule', path: '/schedule' },
  { icon: UserCheck, label: 'Attendance', path: '/attendance' },
  { icon: Bot, label: 'AI Assistant', path: '/student-ai-assistant' },
  { icon: User, label: 'Profile', path: '/profile' },
];

const professorNavItems = [
  { icon: Home, label: 'Dashboard', path: '/professor-dashboard' },
  { icon: BookOpen, label: 'My Courses', path: '/professor-courses' },
  { icon: CalendarCheck, label: 'Attendance', path: '/professor-attendance' },
  { icon: Bot, label: 'AI Assistant', path: '/professor-chatbot' },
  { icon: User, label: 'Profile', path: '/professor-profile' },
];

export default function UnifiedNavbar({ 
  userName = 'Ahmed Hassan', 
  userAvatar,
  userType = 'student',
  onMenuToggle,
  isMenuOpen = false
}: UnifiedNavbarProps) {
  const [unreadCount, setUnreadCount] = useState(0);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const { logout, isLoading } = useLogout();
  const navigate = useNavigate();
  const location = useLocation();
  const { isMobile } = useResponsive();

  // Calculate unread notifications
  useEffect(() => {
    const count = notificationsData.filter(n => !n.read).length;
    setUnreadCount(count);
  }, []);

  const handleLogoutClick = () => {
    setShowLogoutModal(true);
  };

  const handleLogoutConfirm = async () => {
    const success = await logout();
    if (success) {
      setShowToast(true);
      setShowLogoutModal(false);
    }
  };

  const handleLogoutCancel = () => {
    setShowLogoutModal(false);
  };

  const handleProfileClick = () => {
    const targetPath = userType === 'student' ? '/profile' : '/professor-profile';
    navigate(targetPath);
  };

  const navItems = userType === 'student' ? studentNavItems : professorNavItems;
  const searchPlaceholder = userType === 'student' 
    ? 'Search courses, professors, exams...' 
    : 'Search courses, students, assignments...';
  const userTitle = userType === 'student' ? 'Student' : 'Professor';
  const dashboardTitle = userType === 'student' ? 'Student Dashboard' : 'Professor Dashboard';

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white dark:bg-cardDark border-b border-gray-200 dark:border-gray-700 px-4 sm:px-6 lg:px-8 py-4 transition-colors duration-200"
      >
        <div className="flex items-center justify-between">
          {/* Mobile menu button */}
          {isMobile && onMenuToggle && (
            <HamburgerMenu
              isOpen={isMenuOpen}
              onClick={onMenuToggle}
              className="mr-4"
            />
          )}

          {/* University Logo */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">U</span>
            </div>
            <div className={isMobile ? 'hidden sm:block' : ''}>
              <h1 className="text-lg font-semibold text-gray-900 dark:text-textDark">University Portal</h1>
              <p className="text-xs text-gray-500 dark:text-mutedDark">{dashboardTitle}</p>
            </div>
          </motion.div>

          {/* Navigation Links */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="hidden lg:flex items-center gap-1"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={2} />
                  {item.label}
                </Link>
              );
            })}
          </motion.div>

          {/* Search Bar - hidden on mobile */}
          {!isMobile && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex-1 max-w-xl mx-4 lg:mx-8"
            >
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                <input
                  type="text"
                  placeholder={searchPlaceholder}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-darkBg border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-700 dark:text-textDark placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>
            </motion.div>
          )}

          {/* Right Side Actions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex items-center gap-2 sm:gap-4"
          >
            {/* Search icon for mobile */}
            {isMobile && (
              <button
                className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Search"
                title="Search"
              >
                <Search className="w-5 h-5" />
              </button>
            )}

            <DarkModeToggle />
            <NotificationBell unreadCount={unreadCount} userType={userType} />
            
            {!isMobile && (
              <button
                className="p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Calendar"
                title="Calendar"
              >
                <Calendar className="w-5 h-5" />
              </button>
            )}

            <button
              onClick={handleLogoutClick}
              className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Logout"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>

            {/* User Avatar */}
            <div className="flex items-center gap-3">
              <button
                onClick={handleProfileClick}
                className="focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 rounded-full transition-all duration-200 hover:scale-105 min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label={`Go to ${userName}'s profile`}
                title="View Profile"
              >
                {userAvatar ? (
                  <img
                    src={userAvatar}
                    alt={userName}
                    className="w-10 h-10 rounded-full object-cover border-2 border-gray-200 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500 transition-colors duration-200 cursor-pointer"
                  />
                ) : (
                  <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${
                    userType === 'student' 
                      ? 'from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700' 
                      : 'from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700'
                  } flex items-center justify-center text-white font-semibold transition-all duration-200 cursor-pointer`}>
                    {userName.split(' ').map(n => n[0]).join('')}
                  </div>
                )}
              </button>
              <div className="hidden md:block">
                <p className="text-sm font-medium text-gray-900 dark:text-textDark">{userName}</p>
                <p className="text-xs text-gray-500 dark:text-mutedDark">{userTitle}</p>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.header>

      <ConfirmModal
        isOpen={showLogoutModal}
        title="Confirm Logout"
        message="Are you sure you want to log out?"
        confirmText="Logout"
        cancelText="Cancel"
        onConfirm={handleLogoutConfirm}
        onCancel={handleLogoutCancel}
        isLoading={isLoading}
      />

      {showToast && (
        <Toast
          message="Logged out successfully"
          type="success"
          duration={2000}
          onClose={() => setShowToast(false)}
        />
      )}
    </>
  );
}

